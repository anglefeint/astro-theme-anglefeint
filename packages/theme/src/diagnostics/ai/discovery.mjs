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

export async function discover({ read, report, ard, site }) {
  const home = parse(await read('/', 'html'));
  const link = home.querySelector('link[rel=ard]')?.getAttribute('href');
  if (!link) {
    if (ard) {
      report.error('/', 'ARD enabled but discovery link missing');
    }
    report.checks.ard = ard ? 'missing' : 'disabled';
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
export async function webMcp({ read, report, web }, html) {
  if (!web) {
    report.checks.webMcp = 'disabled';
    return;
  }
  const script = html.querySelector('script[data-anglefeint-machine=webmcp]')?.textContent ?? '';
  const entry = script.match(/import\("([^"]+)"\)/)?.[1];
  if (!entry || !script.includes('registerTool')) {
    throw new Error('Missing WebMCP bootstrap');
  }
  if (!report.checks.webMcp) {
    const client = await read(entry, 'js');
    if (!client.includes('registerTool')) {
      throw new Error('Invalid WebMCP asset');
    }
    report.checks.webMcp = 'static assets';
  }
  const index = script.match(/"index":"([^"]+)"/)?.[1];
  if (index) {
    const rows = JSON.parse(await read(index, 'json'));
    if (
      !Array.isArray(rows) ||
      !rows.length ||
      rows.some((row) => !row.id || !row.url || !row.kind)
    ) {
      throw new Error('Invalid WebMCP catalog');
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
