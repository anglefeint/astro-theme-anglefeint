import { homeUrl, inspectHome } from './home.mjs';
import { inspectLocale } from './content.mjs';

export async function inspectIndexes(context, locales, skillLinks) {
  const { report, read, maxRequests } = context;
  const index = await report.try('/llms.txt', () => read('/llms.txt', 'txt'));
  if (!index) {
    return;
  }
  const indexed = new Set();

  const entries = languageEntries(index, report);
  let complete = true;
  for (const [, locale, url, count] of entries) {
    if (report.requests >= maxRequests) {
      complete = false;
      report.error(url, 'Reached site.aiDiagnostics.maxRequests');
      break;
    }
    if (url !== new URL('/' + locale + '/llms.txt', context.site).href) {
      report.error(url, 'Incorrect language index URL for ' + locale);
      complete = false;
      continue;
    }
    if (locales.length && !locales.includes(locale)) {
      report.error(url, 'Unexpected language export for ' + locale);
    }
    if (report.locales.includes(locale)) {
      report.error(url, 'Duplicate language');
      continue;
    }
    report.locales.push(locale);
    const docs = await report.try(url, () => inspectLocale(context, locale, url));
    if (!docs) {
      complete = false;
      continue;
    }

    checkDocuments(report, indexed, docs, { url, count, skillLinks });
  }
  await checkMissingLocales(context, locales, entries);
  if (complete && context.full && context.urls) {
    checkCoverage(report, context.urls, indexed);
  }
  checkTranslations(report, context.alternates);
}

async function checkMissingLocales(context, locales, entries) {
  const { report } = context;
  const listed = new Set(entries.map((entry) => entry[1]));
  for (const locale of locales) {
    if (listed.has(locale)) {
      continue;
    }
    if (report.requests >= context.maxRequests) {
      report.error(homeUrl(context, locale), 'Reached site.aiDiagnostics.maxRequests');
      return;
    }
    report.warn('/llms.txt', 'No exports for ' + locale);
    await report.try(homeUrl(context, locale), () => inspectHome(context, locale, []));
  }
}

function languageEntries(index, report) {
  // Site-provided notes precede the generated language list.
  const generated = index.split('\n## Languages\n').at(-1);
  const entries = [
    ...generated.matchAll(/^- \[([\w-]+)\]\((https?:\/\/[^\s]+\/llms\.txt)\): (\d+) documents/gm),
  ];
  if (!entries.length) {
    if (index.includes('No public content is currently exported.')) {
      report.warn('/llms.txt', 'No public content');
    } else {
      report.error('/llms.txt', 'No valid language index links');
    }
  }

  return entries;
}

function checkDocuments(report, indexed, docs, { url, count, skillLinks }) {
  for (const doc of docs) {
    if (indexed.has(doc)) {
      report.error(doc, 'Document listed in multiple indexes');
    }
    indexed.add(doc);
  }
  const uniqueCount = new Set(docs).size;
  if (uniqueCount !== Number(count) || uniqueCount !== docs.length) {
    report.error(url, 'Incorrect document count or duplicate links');
  }
  if (skillLinks && docs.some((link) => link.includes('/blog/')) && !skillLinks.has(url)) {
    report.error(url, 'Missing language index link in Agent Skills');
  }
}

function checkCoverage(report, urls, indexed) {
  // Look in the opposite direction too. A missing document cannot reveal itself
  // through the Markdown index. Skip numeric blog pagination and utility pages.
  for (const url of urls) {
    const pathname = new URL(url).pathname;
    if (/^\/(?:[\w-]+\/)?blog\/(?!\d+\/$).+\/$/.test(pathname) && !indexed.has(url + 'index.md')) {
      report.warn(url, 'Sitemap article absent from the Markdown index');
    }
  }
}

function checkTranslations(report, alternates) {
  for (const [url, { locale, translations }] of alternates) {
    for (const [lang, href] of translations) {
      const translation = alternates.get(href);
      if (
        translation &&
        (translation.locale !== lang || translation.translations.get(locale) !== url)
      ) {
        report.warn(url, 'Check reciprocal hreflang ' + lang);
      }
    }
  }
}
