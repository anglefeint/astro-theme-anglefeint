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
    '---\ntitle: "测试"\nlanguage: "zh"\nauthor: "Editor"\npublished: "2025-01-01"\nurl: "' +
    site +
    '/zh/blog/post/"\n---\n\n# 测试\n\n正文';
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
      '/zh/blog/post/index.md"><link rel="describedby" href="' +
      site +
      '/zh/llms.txt">' +
      '<meta name="author" content="Editor"><meta property="article:published_time" content="2025-01-01">' +
      '<article data-machine-readable><h1>测试</h1><div class="ai-prose-body">正文</div></article></html>',
  };
}
const config = { languages: { zh: 'zh-CN' }, ard: true, locales: ['zh'] };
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
  const dir = await writeSite(t, fixture(site));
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

function rootSite() {
  const files = fixture(site);
  files['/'] +=
    files['/zh/'] +
    '<script data-anglefeint-machine="webmcp">if(navigator.modelContext?.registerTool)import("/client.js").then(m=>m.mount({"index":"/catalog.json"}))</script>';
  files['/zh/'] = '<meta http-equiv="refresh" content="0;url=/">';
  files['/client.js'] = 'navigator.modelContext.registerTool({})';
  files['/catalog.json'] = JSON.stringify([
    { id: '/zh/blog/post/index.md', kind: 'article', url: site + '/zh/blog/post/' },
  ]);
  return files;
}

async function checkRoot(t, files, options = {}) {
  const dir = await writeSite(t, files);
  const report = await diagnose({
    ...config,
    site,
    dir,
    defaultLocale: 'zh',
    prefixMode: 'never',
    web: true,
    ...options,
  });
  return report.issues.filter((issue) => issue.severity === 'error');
}

test('a non-English default home at root retains localized feeds and ignores description links', async (t) => {
  const files = rootSite();
  files['/zh/llms.txt'] = files['/zh/llms.txt'].replace(
    'index.md)',
    'index.md): [other](https://external.example/note.md)'
  );
  assert.deepEqual(await checkRoot(t, files), []);
  files['/'] = fixture(site)['/'];
  const errors = await checkRoot(t, files);
  assert.deepEqual(
    errors.map(({ resource, message }) => [resource, message]),
    [
      [site + '/', 'Missing RSS discovery link'],
      [site + '/', 'Missing WebMCP bootstrap'],
    ]
  );
});

test('wrong-language feeds, catalogs and missing catalog references fail independently', async (t) => {
  const files = rootSite();
  files['/'] = files['/'].replace('/zh/rss.xml', '/ja/rss.xml');
  files['/ja/rss.xml'] = files['/zh/rss.xml'];
  files['/catalog.json'] = files['/catalog.json'].replace('/zh/blog/post/"', '/ja/blog/post/"');
  const errors = await checkRoot(t, files);
  assert.deepEqual(
    errors.map((e) => e.message),
    ['Unexpected RSS URL for zh', 'Unexpected WebMCP destination for zh']
  );
  files['/'] = rootSite()['/'].replace('"index":"/catalog.json"', '');
  assert.equal((await checkRoot(t, files))[0].message, 'Missing WebMCP catalog');
});

test('missing article and index backlink, robots exclusions and truncated RSS are visible', async (t) => {
  const files = rootSite();
  files['/zh/blog/post/'] =
    files['/zh/blog/post/'].replace('describedby', 'other').split('<article')[0] +
    '<meta name="robots" content="follow"><meta name="robots" content="noindex">';
  files['/_headers'] = '/\n  X-Robots-Tag: none\n';
  files['/zh/rss.xml'] = '<rss><channel>';
  const errors = await checkRoot(t, files);
  for (const reason of [
    'HTML article',
    'index backlink',
    'Non-indexable',
    'X-Robots',
    'Invalid RSS',
  ]) {
    assert(
      errors.some((e) => e.message.includes(reason)),
      reason
    );
  }
});

test('a language without exports still checks RSS and needs no WebMCP catalog', async (t) => {
  const files = fixture(site);
  files['/'] = files['/zh/'];
  files['/llms.txt'] = 'No public content is currently exported.';
  assert.deepEqual(await checkRoot(t, files, { ard: false }), []);
  files['/'] = '<html></html>';
  assert.equal(
    (await checkRoot(t, files, { ard: false }))[0].message,
    'Missing RSS discovery link'
  );
});

test('stale languages, wrong index and full-text targets cannot silently pass', async (t) => {
  const files = rootSite();
  files['/zh/llms.txt'] = files['/zh/llms.txt'].replace('zh/llms-full', 'ja/llms-full');
  files['/ja/llms-full.txt'] = files['/zh/llms-full.txt'];
  const errors = await checkRoot(t, files, { locales: ['en'] });
  assert(errors.some((e) => e.message.includes('Unexpected language export')));
  assert(errors.some((e) => e.message.includes('Unexpected full-text')));
  files['/llms.txt'] = files['/llms.txt'].replace('/zh/', '/ja/');
  assert.equal((await checkRoot(t, files))[0].message, 'Incorrect language index URL for zh');
});

test('an interrupted scan does not diagnose unvisited language indexes as missing', async (t) => {
  const files = rootSite();
  files['/llms.txt'] += '\n- [ja](' + site + '/ja/llms.txt): 1 documents';
  const dir = await writeSite(t, files);
  const report = await diagnose({
    ...config,
    dir,
    site,
    defaultLocale: 'zh',
    prefixMode: 'never',
    locales: ['zh', 'ja'],
    full: true,
    settings: { maxRequests: 6 },
  });
  assert.equal(report.requests, 6);
  assert(report.issues.some((issue) => issue.message.includes('maxRequests')));
  assert(
    !report.issues.some(
      (issue) =>
        issue.message.includes('No exports') || issue.message.includes('Sitemap article absent')
    )
  );
});

test('custom ARD manifests are left alone when the built-in integration is off', async (t) => {
  const files = rootSite();
  files['/.well-known/ard.json'] = '{}';
  assert.deepEqual(await checkRoot(t, files, { ard: false }), []);
  assert.equal((await checkRoot(t, files))[0].message, 'Invalid ARD entries');
});

test('duplicate records do not pass WebMCP catalog validation', async (t) => {
  const files = rootSite();
  const [row] = JSON.parse(files['/catalog.json']);
  files['/catalog.json'] = JSON.stringify([row, row]);
  assert.equal((await checkRoot(t, files))[0].message, 'Duplicate WebMCP catalog ID');
});
