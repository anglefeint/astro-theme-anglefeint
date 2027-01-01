import assert from 'node:assert/strict';
import { parse } from 'node-html-parser';
import { access, mkdir, writeFile, readdir } from 'node:fs/promises';
export async function prepareTemplateMedia(file) {
  // Generated silence exercises real audio loading without shipping copyrighted media.
  const wave = Buffer.alloc(44 + 8000 * 2 * 10);
  wave.write('RIFF');
  wave.writeUInt32LE(wave.length - 8, 4);
  wave.write('WAVEfmt ', 8);
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(1, 20);
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(8000, 24);
  wave.writeUInt32LE(16000, 28);
  wave.writeUInt16LE(2, 32);
  wave.writeUInt16LE(16, 34);
  wave.write('data', 36);
  wave.writeUInt32LE(wave.length - 44, 40);
  await mkdir(file('public/music'), { recursive: true });
  await writeFile(file('public/music/tone.wav'), wave);
  await writeFile(file('.env'), 'PUBLIC_SITE_URL=https://acceptance.example\n');
  const originalFragment =
    '---\nid: User0001\npubDate: 2026-11-11T08:00:00Z\n---\nRemote fragment preservation sentinel.\n';
  await mkdir(file('src/content/fragments/en'), { recursive: true });
  await writeFile(file('src/content/fragments/en/personal.md'), originalFragment);
  return originalFragment;
}
export async function checkGeneratedFragments({ run, file, read, results }, originalFragment) {
  await run('new-fragment', ['--help']);
  await run('new-fragment');
  const [defaultFragment] = (await readdir(file('src/content/fragments/en'))).filter(
    (name) => name !== 'personal.md'
  );
  assert.match(
    await read(`src/content/fragments/en/${defaultFragment}`),
    /^id: '[A-Za-z0-9]{8}'$/m
  );
  assert.equal(
    await read(`src/content/fragments/en/${defaultFragment}`),
    await read(`src/content/fragments/zh-hant/${defaultFragment}`)
  );
  await run('new-fragment', ['--locales', 'en,zh-hant']);
  assert.equal(await read('src/content/fragments/en/personal.md'), originalFragment);
  assert.equal((await readdir(file('src/content/fragments/en'))).length, 3);
  assert.equal((await readdir(file('src/content/fragments/zh-hant'))).length, 2);
  results.push({
    check: 'published fragment CLI and existing Markdown preservation',
    status: 'passed',
  });
}
export async function checkCustomizedOutput({ file, read, results }) {
  const home = await read('dist/en/index.html');
  const machineIndex = await read('dist/llms.txt');
  assert(machineIndex.includes('# Acceptance site'));
  assert(machineIndex.includes('Acceptance global policy'));
  assert(machineIndex.includes('https://acceptance.example/en/about/'));
  assert(machineIndex.includes('https://example.org/'));
  assert(machineIndex.includes('https://acceptance.example/zh-hant/llms.txt'));
  assert(!machineIndex.includes('/ja/llms.txt'));
  await assert.rejects(access(file('dist/ja/llms.txt')), { code: 'ENOENT' });
  const machineArticle = await read('dist/zh-hant/blog/configured-locales/index.md');
  assert(machineArticle.includes('author: "Acceptance author"'));
  assert(machineArticle.includes('驗收引用說明。'));
  assert(machineArticle.includes('not part of the article'));
  assert(!machineArticle.includes('Acceptance global policy'));
  assert(!machineArticle.includes('Additional links'));
  assert(
    (await read('dist/en/blog/configured-locales/index.md')).includes('Acceptance global policy')
  );
  assert.equal((await read('dist/en/llms-full.txt')).match(/Acceptance global policy/g).length, 1);
  assert((await read('dist/zh-hant/llms.txt')).includes('驗收引用說明。'));
  assert((await read('dist/zh-hant/llms-full.txt')).includes('驗收引用說明。'));
  results.push({
    check: 'AI context ships through global/localized indexes, bundles and single articles',
    status: 'passed',
  });
  assert(machineArticle.includes('https://acceptance.example/zh-hant/blog/configured-locales/'));
  results.push({
    check: 'machine exports reuse configured identity/origin/languages even with search disabled',
    status: 'passed',
  });
  assert.equal(parse(home).querySelector('.frontier-contact'), null);
  assert(parse(home).querySelector('.frontier-dropdown a[href$="/decoder/"]'));
  assert.equal(home.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1], 'Acceptance home heading');
  assert.ok(home.includes('Acceptance shared signal'));
  const chineseHome = await read('dist/zh-hant/index.html');
  assert.equal(chineseHome.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1], '驗收中文首頁');
  assert.ok(chineseHome.includes('驗收中文信號'));
  assert.ok(home.includes('<title>Acceptance site</title>'));
  assert.match(home, /https:\/\/acceptance.example\/en\//);
  for (const missing of [
    'dist/en/about/index.html',
    'dist/ja/index.html',
    'dist/en/tags/index.html',
    'dist/pagefind/anglefeint.json',
  ]) {
    await assert.rejects(access(file(missing)), { code: 'ENOENT' });
  }
  assert.match(await read('dist/en/blog/2/index.html'), /Acceptance site/);
  assert((await read('dist/sitemap-index.xml')).includes('https://acceptance.example/'));
  assert((await read('dist/en/rss.xml')).includes('https://acceptance.example/'));
  const fragmentFeed = parse(await read('dist/en/fragments/index.html'));
  assert.equal(fragmentFeed.querySelectorAll('[data-fragment-id]').length, 2);
  assert.equal(fragmentFeed.querySelectorAll('[data-fragment-comments]').length, 0);
  const zhFragmentFeed = parse(await read('dist/zh-hant/fragments/index.html'));
  assert.equal(zhFragmentFeed.querySelectorAll('[data-fragment-id]').length, 2);
  assert.equal(zhFragmentFeed.querySelectorAll('[data-fragment-comments]').length, 0);
  const secondFragmentPage = parse(await read('dist/en/fragments/2/index.html'));
  assert.equal(secondFragmentPage.querySelectorAll('[data-fragment-id]').length, 1);
  assert.match(secondFragmentPage.textContent, /Remote fragment preservation sentinel/);
  const fragmentIndexHref = fragmentFeed
    .querySelector('[data-fragment-index]')
    .getAttribute('data-fragment-index');
  assert.match(
    fragmentFeed.querySelector('meta[property="og:image"]').getAttribute('content'),
    /anglefeint-og.*\.jpg$/
  );
  assert.match(fragmentIndexHref, /^\/en\/fragments\/index\/[a-f0-9]{16}\.json$/);
  const fragmentIndex = JSON.parse(await read(`dist${fragmentIndexHref}`));
  assert.equal(fragmentIndex.version, 1);
  assert.equal(fragmentIndex.totalPages, 2);
  assert.equal(fragmentIndex.pages['User0001'], 2);
}
