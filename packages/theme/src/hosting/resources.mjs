const EXPORT_PATTERNS = [
  '/robots.txt',
  '/sitemap-*.xml',
  '/:locale/rss.xml',
  '/llms.txt',
  '/:locale/llms.txt',
  '/:locale/llms-full.txt',
  '/_agents/:skill/SKILL.md',
  '/:locale/about/index.md',
  '/:locale/fragments/index.md',
];
// Never use /* for HTML. It also matches scripts, images and other assets.
const PAGE_PATTERNS = ['/', '/*/', '/*.html'];

export function collectResources(files, prefix, { site, pages = [], locales }) {
  const types = new Map();
  const patterns = new Set(EXPORT_PATTERNS);
  for (const file of files) {
    if (file.endsWith('.txt')) {
      types.set(resourcePath(prefix, file), 'text/plain');
      continue;
    }
    if (!file.endsWith('.md')) {
      continue;
    }
    types.set(resourcePath(prefix, file), 'text/markdown');
    const folder = file.match(/^(?:[a-zA-Z0-9-]+\/)?blog\//);
    if (folder) {
      patterns.add('/' + folder[0] + '*.md');
    }
  }
  if (site) {
    types.set(resourcePath(prefix, 'robots.txt'), 'text/plain');
    types.set(resourcePath(prefix, 'sitemap-index.xml'), 'application/xml');
    types.set(resourcePath(prefix, 'sitemap-0.xml'), 'application/xml');
    for (const locale of locales ?? []) {
      types.set(resourcePath(prefix, locale + '/rss.xml'), 'application/rss+xml');
    }
    for (const file of pages) {
      const route = file.replace(/(^|\/)index\.html$/, '$1');
      types.set(resourcePath(prefix, route), 'text/html');
    }
    for (const pattern of PAGE_PATTERNS) {
      patterns.add(pattern);
    }
  }
  return { types, patterns };
}

function resourcePath(prefix, file) {
  return new URL(prefix + '/' + file, 'https://local.invalid').pathname;
}
