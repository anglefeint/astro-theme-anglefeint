import { excludesIndexing } from './response.mjs';
import { parse } from 'node-html-parser';
import { homeUrl, inspectHome } from './home.mjs';

export async function inspectLocale(context, locale, index) {
  const { read, report, full, samplePerLocale, site } = context;
  const text = await read(index, 'txt');
  if (!text.includes('\nLanguage: ' + locale + '\n')) {
    throw new Error('Index language mismatch');
  }

  const docs = documentLinks(text, site);
  const bundle = await readBundle(read, report, index, text);
  await report.try(homeUrl(context, locale), () => inspectHome(context, locale, docs));
  const selected = full ? docs : docs.slice(0, samplePerLocale);
  for (const link of new Set(selected)) {
    if (report.requests >= context.maxRequests) {
      report.error(link, 'Reached site.aiDiagnostics.maxRequests');
      break;
    }
    await report.try(link, () => inspectDocument(context, link, locale, bundle));
  }
  return docs;
}

function documentLinks(text, site) {
  // Only generated list destinations are documents. Descriptions may contain other links.
  const optional = text.lastIndexOf('\n## Optional\n');
  const sections = optional < 0 ? text : text.slice(0, optional);
  const docs = [];
  for (const section of sections.split(/^## /m)) {
    if (!/^(?:Articles|Fragments|About)\n/.test(section)) {
      continue;
    }
    for (const match of section.matchAll(/^- \[.*?\]\((https?:\/\/\S+?\.md)\)(?:: |$)/gm)) {
      docs.push(match[1]);
    }
  }
  if (docs.some((url) => new URL(url).origin !== new URL(site).origin)) {
    throw new Error('Foreign origin in document index');
  }
  if (!docs.length) {
    throw new Error('No Markdown links');
  }

  return docs;
}

async function readBundle(read, report, index, text) {
  const optional = text.split('\n## Optional\n').at(-1);
  const bundleLink = optional.match(/^- \[Full text\]\((\S+)\)/m)?.[1];
  if (!bundleLink) {
    report.error(index, 'Missing full-text link');
    return;
  }

  if (bundleLink !== new URL('llms-full.txt', index).href) {
    report.error(index, 'Unexpected full-text link');
    return;
  }
  return report.try(bundleLink, () => read(bundleLink, 'txt'));
}

async function inspectDocument(context, link, locale, bundle) {
  const { read, report, urls, alternates } = context;
  const tag = language(context.languages[locale] ?? locale);
  const md = await read(link, 'md');

  const original = md.split('\n\n---\n\n<!-- Site-provided context;')[0].trim();
  const fields = parseMarkdown(original, locale);
  const { url } = fields;
  if (new URL(url).origin !== new URL(context.site).origin) {
    throw new Error('Foreign canonical origin');
  }
  if (bundle && !bundle.includes(original)) {
    report.error(link, 'Content missing or different in full-text bundle');
  }
  if (urls && !urls.has(url)) {
    report.warn(url, 'Canonical page absent from Sitemap');
  }
  const html = parse(await read(url, 'html'));

  checkPage(html, fields, { link, tag }, report);
  checkArticle(html, fields, report);
  alternates.set(url, { locale: tag, translations: translationsFor(html, url, report) });
  report.documents++;
}

function parseMarkdown(md, locale) {
  const front = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!front) {
    throw new Error('Missing Markdown metadata');
  }
  const fields = Object.fromEntries(
    front[1].split('\n').map((line) => {
      const separator = line.indexOf(':');
      return [line.slice(0, separator), JSON.parse(line.slice(separator + 1))];
    })
  );
  const { url, title } = fields;
  if (!title || !url || fields.language !== locale) {
    throw new Error('Missing title, URL or mismatched language');
  }
  if (
    !md
      .slice(front[0].length)
      .trim()
      .startsWith('# ' + title + '\n')
  ) {
    throw new Error('Missing heading or body');
  }

  return fields;
}

function checkPage(html, { url, author, language: locale }, { link, tag }, report) {
  if (attribute(html, 'link[rel=canonical]') !== url) {
    report.error(url, 'Canonical URL mismatch');
  }
  if (attribute(html, 'link[type="text/markdown"]') !== link) {
    report.error(url, 'Missing Markdown backlink');
  }
  const index = new URL('/' + locale + '/llms.txt', url).href;
  const descriptions = html.querySelectorAll('link[rel=describedby]');
  if (!descriptions.some((link) => link.getAttribute('href') === index)) {
    report.error(url, 'Missing or incorrect language index backlink');
  }
  if (language(attribute(html, 'html', 'lang')) !== tag) {
    report.error(url, 'HTML language mismatch');
  }
  if (!attribute(html, 'meta[charset]', 'charset')?.match(/^utf-8$/i)) {
    report.warn(url, 'Missing HTML UTF-8 meta');
  }
  if (excludesIndexing(html)) {
    report.error(url, 'Non-indexable page exported');
  }
  if (author !== compact(attribute(html, 'meta[name=author]', 'content'))) {
    report.warn(url, 'Author mismatch');
  }
  const og = attribute(html, 'meta[property="og:url"]', 'content');
  if (og && og !== url) {
    report.warn(url, 'Open Graph URL differs from canonical');
  }
}

function checkArticle(html, fields, report) {
  const { url, author, title } = fields;
  const article = html.querySelector('article[data-machine-readable]');
  if (!article) {
    if (fields.published || /^\/[\w-]+\/blog\//.test(new URL(url).pathname)) {
      report.error(url, 'Missing HTML article');
    }
    return;
  }
  if (!article.querySelector('.ai-prose-body')?.innerHTML.trim()) {
    report.error(url, 'Missing HTML article body');
  }
  const heading = article.querySelector('h1');
  if (compact(heading?.getAttribute('aria-label') || heading?.textContent) !== title) {
    report.error(url, 'Article title differs from Markdown');
  }
  if (
    !author ||
    !fields.published ||
    fields.published !== attribute(html, 'meta[property="article:published_time"]', 'content')
  ) {
    report.warn(url, 'Check author and publication date');
  }
}

function translationsFor(html, url, report) {
  const translations = new Map();
  for (const el of html.querySelectorAll('link[hreflang]')) {
    const lang = language(el.getAttribute('hreflang'));
    const href = el.getAttribute('href');
    if (lang === 'x-default') {
      continue;
    }
    if (!href || new URL(href).origin !== new URL(url).origin || translations.has(lang)) {
      report.warn(url, 'Check alternate ' + lang);
    }
    translations.set(lang, href);
  }

  return translations;
}

function compact(text) {
  return text?.replace(/\s+/g, ' ').trim();
}

function language(value) {
  return value?.toLowerCase();
}

function attribute(root, selector, attr = 'href') {
  return root.querySelector(selector)?.getAttribute(attr);
}
