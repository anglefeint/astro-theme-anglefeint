import { excludesIndexing } from './response.mjs';
import { parse } from 'node-html-parser';
import { localeHomePath } from '../../project/i18n/home.mjs';
import { webMcp } from './discovery.mjs';

export function homeUrl(context, locale) {
  const { defaultLocale, prefixMode, site } = context;
  const path = locale ? localeHomePath(locale, defaultLocale, prefixMode) : '/';
  return new URL(path, site).href;
}

export async function inspectHome(context, locale, docs) {
  const { read, report } = context;
  const home = homeUrl(context, locale);
  const page =
    locale === context.defaultLocale ? context.defaultPage : parse(await read(home, 'html'));
  if (!page) {
    // Loading the default home failed during discovery and was already reported.
    return;
  }
  if (page.querySelector('meta[http-equiv="refresh"]')) {
    throw new Error('Expected a homepage, found a redirect');
  }
  if (excludesIndexing(page)) {
    report.error(home, 'Non-indexable homepage');
  }
  const feed = page.querySelector('link[type="application/rss+xml"]')?.getAttribute('href');
  if (!feed) {
    report.error(home, 'Missing RSS discovery link');
  } else {
    await report.try(feed, () => inspectFeed(context, new URL(feed, home), locale));
  }
  const needsCatalog = docs.some((doc) => catalogSource(context, doc));
  await webMcp(context, page, { needsCatalog, locale });
}

function catalogSource({ search, fragments }, doc) {
  const path = new URL(doc).pathname;
  if (/^\/[\w-]+\/fragments\/index\.md$/.test(path)) {
    return fragments;
  }
  return search || path.includes('/blog/');
}

async function inspectFeed({ read, site }, feed, locale) {
  if (feed.href !== new URL('/' + locale + '/rss.xml', site).href) {
    throw new Error('Unexpected RSS URL for ' + locale);
  }
  const xml = await read(feed.href, 'rss');
  if (!/<rss\b[^>]*>\s*<channel\b[^>]*>[\s\S]*<\/channel>\s*<\/rss>\s*$/i.test(xml)) {
    throw new Error('Invalid RSS');
  }
}
