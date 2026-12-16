import { parse } from 'node-html-parser';
import { links, webMcp } from './discovery.mjs';

export async function inspectLocale(context, locale, index) {
  const { read, report, full, samplePerLocale, site } = context;
  const text = await read(index, 'txt');
  if (!text.includes('\nLanguage: ' + locale + '\n')) {
    throw new Error('Index language mismatch');
  }

  const docs = documentLinks(text, site);
  const bundle = await readBundle(read, report, index, text);
  const home = new URL('./', index).href;
  await report.try(home, () => inspectHome(context, home));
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
  const docs = links(
    text
      .split('\n## Optional\n')[0]
      .split(/\n## (?:Articles|Fragments|About)\n/)
      .slice(1)
      .join('\n')
  ).filter((url) => url.endsWith('.md'));
  if (docs.some((url) => new URL(url).origin !== new URL(site).origin)) {
    throw new Error('Foreign origin in document index');
  }
  if (!docs.length) {
    throw new Error('No Markdown links');
  }

  return docs;
}

async function readBundle(read, report, index, text) {
  const optionalLinks = links(text.split('\n## Optional\n')[1] ?? '');
  const bundleLink = optionalLinks.find((url) => url.endsWith('/llms-full.txt'));
  if (!bundleLink) {
    report.error(index, 'Missing full-text link');
    return;
  }

  return report.try(bundleLink, () => read(bundleLink, 'txt'));
}

async function inspectHome(context, home) {
  const { read, report } = context;
  const page = parse(await read(home, 'html'));
  const feed = attribute(page, 'link[type="application/rss+xml"]');
  if (!feed) {
    report.error(home, 'Missing RSS discovery link');
  } else {
    await report.try(feed, () => inspectFeed(read, feed));
  }
  await webMcp(context, page);
}

async function inspectFeed(read, feed) {
  const xml = await read(feed, 'rss');
  if (!/<rss\b/i.test(xml) || !/<channel\b/i.test(xml)) {
    throw new Error('Invalid RSS');
  }
}

async function inspectDocument(context, link, locale, bundle) {
  const { read, report, urls, alternates } = context;
  const tag = language(context.languages[locale] ?? locale);
  const md = await read(link, 'md');

  const fields = parseMarkdown(md, locale);
  const { url } = fields;
  if (new URL(url).origin !== new URL(context.site).origin) {
    throw new Error('Foreign canonical origin');
  }
  const original = md.split('\n\n---\n\n<!-- Site-provided context;')[0].trim();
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

function checkPage(html, { url, author }, { link, tag }, report) {
  if (attribute(html, 'link[rel=canonical]') !== url) {
    report.error(url, 'Canonical URL mismatch');
  }
  if (attribute(html, 'link[type="text/markdown"]') !== link) {
    report.error(url, 'Missing Markdown backlink');
  }
  if (language(attribute(html, 'html', 'lang')) !== tag) {
    report.error(url, 'HTML language mismatch');
  }
  if (!attribute(html, 'meta[charset]', 'charset')?.match(/^utf-8$/i)) {
    report.warn(url, 'Missing HTML UTF-8 meta');
  }
  if (/noindex|none/i.test(attribute(html, 'meta[name=robots]', 'content'))) {
    report.error(url, 'Non-indexable page exported');
  }
  if (author !== attribute(html, 'meta[name=author]', 'content')) {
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
