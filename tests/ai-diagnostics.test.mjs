import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createServer } from 'node:http';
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
    '/zh/about/\n  Content-Type: text/custom\n/en/rss.xml\n  ! Content-Type\n/*\n  X-Test: kept\n';
  await writeFile(file, before);
  const options = {
    site: true,
    locales: ['en', 'zh'],
    pages: [
      'index.html',
      'zh/about/index.html',
      'zh/index.html',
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
  for (const url of ['/', '/en/', '/zh/', '/en/blog/100/']) {
    assert.deepEqual(fields(url), ['text/html; charset=utf-8']);
  }
  assert.deepEqual(fields('/zh/about/'), ['text/custom']);
  assert.deepEqual(fields('/en/rss.xml'), [null]);
  assert.deepEqual(fields('/zh/rss.xml'), ['application/rss+xml; charset=utf-8']);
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

function fixture(site) {
  const md =
    '---\ntitle: "测试"\nlanguage: "zh"\nurl: "' + site + '/zh/blog/post/"\n---\n\n# 测试\n\n正文';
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
      '/llms.txt) [zh](' +
      site +
      '/zh/llms.txt)',
    '/robots.txt': 'User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap-index.xml',
    '/sitemap-index.xml': '<urlset><url><loc>' + site + '/zh/blog/post/</loc></url></urlset>',
    '/llms.txt': '- [zh](' + site + '/zh/llms.txt): 1 documents',
    '/zh/llms.txt':
      '# Site\nLanguage: zh\n## Articles\n- [测试](' +
      site +
      '/zh/blog/post/index.md)\n## Optional\n- [Full text](' +
      site +
      '/zh/llms-full.txt)',
    '/zh/llms-full.txt': md,
    '/zh/': '<html><link type="application/rss+xml" href="/zh/rss.xml"></html>',
    '/zh/rss.xml': '<rss><channel></channel></rss>',
    '/zh/blog/post/index.md': md,
    '/zh/blog/post/':
      '<html lang="zh-CN"><meta charset="utf-8"><link rel="canonical" href="' +
      site +
      '/zh/blog/post/"><link type="text/markdown" href="' +
      site +
      '/zh/blog/post/index.md"></html>',
  };
}
const config = { languages: { zh: 'zh-CN' }, ard: true, locales: ['zh'] };
test('local discovery checks links, content, canonical identity, invalid bytes and symlink escapes', async (t) => {
  const dir = await temp(t);
  const site = 'https://example.org';
  for (const [url, body] of Object.entries(fixture(site))) {
    const file = path.join(dir, url + (url.endsWith('/') ? 'index.html' : ''));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  }
  const options = { ...config, dir, site, full: true };
  const good = await diagnose(options);
  assert.equal(good.ok, true);
  assert.equal(good.documents, 1);
  assert.equal(good.checks.webMcp, 'disabled');
  await writeFile(path.join(dir, 'zh/llms-full.txt'), 'missing body');
  await writeFile(path.join(dir, 'zh/blog/post/index.html'), '<html lang="ja"></html>');
  await writeFile(path.join(dir, 'zh/rss.xml'), Uint8Array.of(255));
  const bad = await diagnose({ ...options, web: true });
  for (const reason of ['Canonical', 'WebMCP', 'language mismatch', 'full-text', 'encoded data']) {
    assert(
      bad.issues.some((i) => i.message.includes(reason)),
      reason
    );
  }
  const outside = await temp(t);
  await writeFile(path.join(outside, 'secret'), 'inaccessible');
  await rm(path.join(dir, 'llms.txt'));
  await symlink(path.join(outside, 'secret'), path.join(dir, 'llms.txt'));
  assert((await diagnose(options)).issues.some((i) => i.message.includes('outside build')));
});

test('live reader checks real response headers and refuses redirects, off-site links and HTML fallbacks', async (t) => {
  let data;
  const server = createServer((req, res) => {
    const body = data[req.url];
    if (body === null) {
      res.writeHead(302, { Location: '/redirected' });
      return res.end();
    }
    const kind = responseType(req.url);
    res.setHeader('Content-Type', kind + (req.url === '/robots.txt' ? '' : '; charset=utf-8'));
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const site = 'http://127.0.0.1:' + server.address().port;
  data = fixture(site);
  const options = { ...config, site, live: true };
  const good = await diagnose(options);
  assert.equal(good.ok, true);
  assert.deepEqual(
    good.issues.map((i) => i.resource),
    ['/robots.txt']
  );
  data['/zh/blog/post/index.md'] = '<html>challenge</html>';
  data['/zh/rss.xml'] = null;
  data['/.well-known/ard.json'] = data['/.well-known/ard.json'].replace(
    site,
    'https://other.invalid'
  );
  const bad = await diagnose(options);
  for (const reason of ['same-origin', 'HTML fallback', 'HTTP 302']) {
    assert(
      bad.issues.some((i) => i.message.includes(reason)),
      reason
    );
  }
  const bounded = await diagnose({ ...options, settings: { maxRequests: 2 } });
  assert.equal(bounded.requests, 2);
  assert.equal(bounded.ok, false);
});

function responseType(url) {
  if (url.endsWith('/')) {
    return 'text/html';
  }
  if (url.endsWith('.md')) {
    return 'text/markdown';
  }
  if (url.endsWith('rss.xml')) {
    return 'application/rss+xml';
  }
  if (url.endsWith('.xml')) {
    return 'application/xml';
  }
  if (url.endsWith('.json')) {
    return 'application/json';
  }
  return 'text/plain';
}
