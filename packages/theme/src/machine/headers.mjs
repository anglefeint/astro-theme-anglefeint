import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Workers joins multiple matching header values with commas. Respect both
// user-defined Content-Type and explicit removals, including host-specific rules.
function matcher(pattern) {
  const route = pattern.replace(/^https?:\/\/[^/]+/i, '');
  const source = route
    .split(/(\*|:[A-Za-z]\w*)/)
    .map((part) => {
      if (part === '*') return '.*';
      if (part.startsWith(':')) return '[^/]+';
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('');
  const regex = new RegExp(`^${source}$`);
  return (url) => regex.test(url);
}

export async function writeExportHeaders(dir, files, prefix = '') {
  const filename = path.join(dir, '_headers');
  const existing = await readFile(filename, 'utf8').catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return '';
  });
  const overrides = new Set();
  let route;
  let count = 0;
  for (const line of existing.split(/\r?\n/)) {
    const value = line.trim();
    if (/^(?:\/|https?:\/\/)/i.test(value)) {
      route = value;
      count++;
    } else if (route && /^(?:content-type\s*:|!\s*content-type$)/i.test(value)) {
      overrides.add(route);
    }
  }

  const urls = [...files]
    .filter((file) => /\.(md|txt)$/.test(file))
    .map((file) => new URL(`${prefix}/${file}`, 'https://local.invalid').pathname);
  const reserved = [...overrides].map(matcher);
  const pending = new Set(urls.filter((url) => !reserved.some((matches) => matches(url))));
  const additions = [];
  function add(pattern, targets) {
    if (!targets.length || !targets.every((url) => pending.has(url))) return;
    if (count >= 100 || pattern.length > 2000) return;
    const type = pattern.endsWith('.md') ? 'markdown' : 'plain';
    additions.push(`${pattern}\n  Content-Type: text/${type}; charset=utf-8`);
    count++;
    for (const url of targets) pending.delete(url);
  }

  // Group articles by locale so /_agents/blog/SKILL.md never also matches a
  // blog rule. A group with a custom override falls back to exact file paths.
  const patterns = new Set([
    '/:locale/llms.txt',
    '/:locale/llms-full.txt',
    '/_agents/:skill/SKILL.md',
    '/:locale/about/index.md',
    '/:locale/fragments/index.md',
  ]);
  for (const url of urls) {
    const relative = url.slice(prefix.length);
    const folder = relative.match(/^\/(?:[a-zA-Z0-9-]+\/)?blog\//);
    if (folder && relative.endsWith('.md')) patterns.add(folder[0] + '*.md');
  }
  for (const pattern of patterns) {
    const rule = prefix + pattern;
    add(rule, urls.filter(matcher(rule)));
  }
  for (const url of pending) add(url, [url]);
  if (pending.size)
    console.warn(
      `_headers limit reached. Configure UTF-8 on your host for ${pending.size} remaining exports.`
    );
  if (additions.length)
    await writeFile(
      filename,
      existing +
        (existing ? (existing.endsWith('\n') ? '\n' : '\n\n') : '') +
        additions.join('\n\n') +
        '\n'
    );
}
