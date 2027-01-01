import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, rename, symlink } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { diagnose } from '../packages/theme/src/diagnostics/ai/index.mjs';
import { writeExportHeaders } from '../packages/theme/src/hosting/index.mjs';
import { parseHeaders } from '../packages/theme/src/hosting/headers.mjs';

async function temp(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'af-readability-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

test('UTF-8 rules target pages and feeds, respect custom headers, and do not leak to assets', async (t) => {
  const dir = await temp(t);
  const file = path.join(dir, '_headers');
  const before =
    '/zh-hant/about/\n  Content-Type: text/custom\n/en/rss.xml\n  ! Content-Type\n/*\n  X-Test: kept\n';
  await writeFile(file, before);
  const options = {
    site: true,
    locales: ['en', 'zh-hant'],
    pages: [
      'index.html',
      'zh-hant/about/index.html',
      'zh-hant/index.html',
      'en/index.html',
      ...Array.from({ length: 150 }, (_, i) => 'en/blog/' + i + '/index.html'),
    ],
  };
  await writeExportHeaders(dir, ['llms.txt'], '', options);
  const headers = await readFile(file, 'utf8');
  assert(headers.startsWith(before));
  function fields(url) {
    return parseHeaders(headers)
      .filter((r) => r.matches(url) && r.fields.has('content-type'))
      .map((r) => r.fields.get('content-type'));
  }
  for (const url of ['/', '/en/', '/zh-hant/', '/en/blog/100/']) {
    assert.deepEqual(fields(url), ['text/html; charset=utf-8']);
  }
  assert.deepEqual(fields('/zh-hant/about/'), ['text/custom']);
  assert.deepEqual(fields('/en/rss.xml'), [null]);
  assert.deepEqual(fields('/zh-hant/rss.xml'), ['application/rss+xml; charset=utf-8']);
  for (const url of ['/sitemap-index.xml', '/sitemap-0.xml', '/sitemap-22.xml']) {
    assert.deepEqual(fields(url), ['application/xml; charset=utf-8']);
  }
  assert.deepEqual(fields('/robots.txt'), ['text/plain; charset=utf-8']);
  for (const url of ['/en/terminal/a.json', '/img/a.svg', '/foo.css', '/_astro/app.js']) {
    assert.deepEqual(fields(url), []);
  }
  await writeExportHeaders(dir, ['llms.txt'], '', options);
  assert.equal(await readFile(file, 'utf8'), headers);
});

test('disabling UTF-8 retains terminal noindex and custom host metadata', async (t) => {
  const dir = await temp(t);
  await writeExportHeaders(dir, ['llms.txt'], '/site', { site: true, utf8: false });
  assert.equal(
    await readFile(path.join(dir, '_headers'), 'utf8'),
    '/site/:locale/terminal/*\n  X-Robots-Tag: noindex\n'
  );
});

function fixture() {
  const md =
    '---\ntitle: "測試"\nlanguage: "zh-hant"\nauthor: "Editor"\npublished: "2025-01-01"\nurl: "' +
    site +
    '/zh-hant/blog/post/"\n---\n\n# 測試\n\n正文';
  return {
    '/': '<html><link rel="ard" href="/.well-known/ard.json"></html>',
    '/.well-known/ard.json': JSON.stringify({
      entries: [
        {
          identifier: 'blog',
          type: 'application/agent-skills+md',
          url: site + '/_agents/blog/SKILL.md',
          capabilities: ['read-markdown'],
        },
      ],
    }),
    '/_agents/blog/SKILL.md':
      '---\nname: blog\ndescription: read\n---\n[index](' +
      site +
      '/llms.txt) [zh-hant](' +
      site +
      '/zh-hant/llms.txt)',
    '/robots.txt': 'User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap-index.xml',
    '/sitemap-index.xml': '<urlset><url><loc>' + site + '/zh-hant/blog/post/</loc></url></urlset>',
    '/llms.txt': '- [zh-hant](' + site + '/zh-hant/llms.txt): 1 documents',
    '/zh-hant/llms.txt':
      '# Site\nLanguage: zh-hant\n## Articles\n- [測試](' +
      site +
      '/zh-hant/blog/post/index.md)\n## Optional\n- [Full text](' +
      site +
      '/zh-hant/llms-full.txt)',
    '/zh-hant/llms-full.txt': md,
    '/zh-hant/': '<html><link type="application/rss+xml" href="/zh-hant/rss.xml"></html>',
    '/zh-hant/rss.xml': '<rss><channel></channel></rss>',
    '/zh-hant/blog/post/index.md': md,
    '/zh-hant/blog/post/':
      '<html lang="zh-Hant"><meta charset="utf-8"><link rel="canonical" href="' +
      site +
      '/zh-hant/blog/post/"><link type="text/markdown" href="' +
      site +
      '/zh-hant/blog/post/index.md"><link rel="describedby" href="' +
      site +
      '/zh-hant/llms.txt">' +
      '<meta name="author" content="Editor"><meta property="article:published_time" content="2025-01-01">' +
      '<article data-machine-readable><h1>測試</h1><div class="ai-prose-body">正文</div></article></html>',
  };
}
const config = { languages: { 'zh-hant': 'zh-Hant' }, ard: true, locales: ['zh-hant'] };
const site = 'https://example.org';

async function writeSite(t, files) {
  const dir = await temp(t);
  for (const [url, body] of Object.entries(files)) {
    const file = path.join(dir, url + (url.endsWith('/') ? 'index.html' : ''));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  }
  return dir;
}

test('local discovery checks links, content, canonical identity, invalid bytes and symlink escapes', async (t) => {
  const dir = await writeSite(t, fixture());
  const options = { ...config, dir, site, full: true };
  const good = await diagnose(options);
  assert.equal(good.ok, true);
  assert.equal(good.documents, 1);
  assert.equal(good.checks.webMcp, 'disabled');
  await writeFile(path.join(dir, 'zh-hant/llms-full.txt'), 'missing body');
  await writeFile(path.join(dir, 'zh-hant/blog/post/index.html'), '<html lang="ja"></html>');
  await writeFile(path.join(dir, 'zh-hant/rss.xml'), Uint8Array.of(255));
  const bad = await diagnose({ ...options, web: true });
  for (const reason of ['Canonical', 'WebMCP', 'language mismatch', 'full-text', 'encoded data']) {
    assert(
      bad.issues.some((i) => i.message.includes(reason)),
      reason
    );
  }
  const outside = await temp(t);
  // A directory junction exercises the same realpath boundary on Windows without elevation.
  const languageDir = path.join(dir, 'zh-hant');
  const externalDir = path.join(outside, 'zh-hant');
  await rename(languageDir, externalDir);
  await symlink(externalDir, languageDir, 'junction');
  assert((await diagnose(options)).issues.some((i) => i.message.includes('outside build')));
});
