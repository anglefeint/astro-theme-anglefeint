import { parse } from 'node-html-parser';

export function links(text) {
  return Array.from(text.matchAll(/\]\((https?:\/\/[^\s]+)\)/g), (m) => m[1]);
}

export async function sitemap({ read, report, site }) {
  const robots = await read('/robots.txt', 'txt');
  const link = robots.match(/^sitemap:\s*(\S+)/im)?.[1];
  if (!link) {
    throw new Error('Missing Sitemap in robots.txt');
  }
  if (/^disallow:\s*\/\s*(?:#.*)?$/im.test(robots)) {
    report.warn('/robots.txt', 'Review crawler-specific site exclusions');
  }
  const xml = await read(link, 'xml');
  const urls = new Set();
  for (const child of /<sitemapindex\b/i.test(xml) ? locations(xml) : [link]) {
    const doc = child === link ? xml : await read(child, 'xml');
    if (!/<urlset\b/i.test(doc)) {
      throw new Error('Expected Sitemap URL set');
    }
    for (const url of locations(doc)) {
      if (new URL(url).origin !== new URL(site).origin) {
        throw new Error('Foreign origin in Sitemap');
      }
      urls.add(url);
    }
  }
  if (!urls.size) {
    throw new Error('Empty Sitemap');
  }
  report.checks.sitemap = urls.size;
  return urls;
}

export async function discover({ read, report, ard, site, defaultPage: home }, url) {
  if (!home) {
    return;
  }
  if (!ard) {
    report.checks.ard = 'disabled';
    return;
  }
  const link = home.querySelector('link[rel=ard]')?.getAttribute('href');
  if (!link) {
    report.error(url, 'ARD enabled but discovery link missing');
    report.checks.ard = 'missing';
    return;
  }
  const { entries } = JSON.parse(await read(link, 'json'));
  if (!Array.isArray(entries)) {
    throw new Error('Invalid ARD entries');
  }
  report.checks.ard = entries.length + ' skills';
  const skillLinks = new Set();
  for (const entry of entries) {
    const targets = await report.try(entry.url, () => inspectSkill(entry, read, site));
    for (const target of targets ?? []) {
      skillLinks.add(target);
    }
  }
  return skillLinks;
}

// Inspect the public bootstrap and data only. Do not execute scripts from the site.
export async function webMcp({ read, report, web, clients }, html, { needsCatalog, locale }) {
  if (!web) {
    report.checks.webMcp = 'disabled';
    return;
  }
  const script = html.querySelector('script[data-anglefeint-machine=webmcp]')?.textContent ?? '';
  if (!needsCatalog && !script) {
    return;
  }
  const entry = script.match(/import\("([^"]+)"\)/)?.[1];
  if (!entry || !script.includes('registerTool')) {
    throw new Error('Missing WebMCP bootstrap');
  }
  await inspectClient({ clients, read, report }, entry);
  const index = script.match(/"index":"([^"]+)"/)?.[1];
  if (!index && needsCatalog) {
    throw new Error('Missing WebMCP catalog');
  }
  if (index) {
    const rows = JSON.parse(await read(index, 'json'));
    validateCatalog(rows, locale, report.site);
  }
}

async function inspectClient({ clients, read, report }, entry) {
  if (!clients.has(entry)) {
    const client = await read(entry, 'js');
    if (!client.includes('registerTool')) {
      throw new Error('Invalid WebMCP asset');
    }
    clients.add(entry);
    report.checks.webMcp = 'static assets';
  }
}

function validateCatalog(rows, locale, site) {
  if (!Array.isArray(rows) || !rows.length) {
    throw new Error('Invalid WebMCP catalog');
  }
  const origin = new URL(site).origin;
  const ids = new Set();
  for (const row of rows) {
    if (!row?.id || !row.url || !['article', 'fragment', 'about'].includes(row.kind)) {
      throw new Error('Invalid WebMCP catalog entry');
    }
    if (ids.has(row.id)) {
      throw new Error('Duplicate WebMCP catalog ID');
    }
    ids.add(row.id);
    const target = new URL(row.url);
    if (target.origin !== origin || !target.pathname.startsWith('/' + locale + '/')) {
      throw new Error('Unexpected WebMCP destination for ' + locale);
    }
  }
}

async function inspectSkill(entry, read, site) {
  if (
    entry.type !== 'application/agent-skills+md' ||
    !entry.url ||
    !entry.identifier ||
    !entry.capabilities?.length
  ) {
    throw new Error('Invalid ARD skill entry');
  }
  const text = await read(entry.url, 'md');
  if (!text.startsWith('---\nname:') || !text.includes('\ndescription:')) {
    throw new Error('Missing skill metadata');
  }
  const targets = links(text);
  if (!targets.includes(new URL('/llms.txt', site).href)) {
    throw new Error('Missing root index link');
  }
  for (const target of Object.values(entry.metadata ?? {})) {
    if (!targets.includes(target) || new URL(target).origin !== new URL(site).origin) {
      throw new Error('Invalid skill destination');
    }
  }

  return targets;
}

function locations(xml) {
  return parse(xml)
    .querySelectorAll('loc')
    .map((el) => el.text.trim());
}
