import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import search, { writeSearchIndex } from '../packages/theme/src/search.mjs';

test('search publishes complete Pagefind bytes before returning, without native disk writes', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-search-'));
  assert.equal(path.dirname(root), os.tmpdir());
  assert.ok(path.basename(root).startsWith('anglefeint-search-'));
  const files = [
    {
      path: 'pagefind-entry.json',
      content: Buffer.from(
        JSON.stringify({ languages: { en: { page_count: 2 }, zh: { page_count: 1 } } })
      ),
    },
    { path: 'index/example.pf_index', content: new Uint8Array(2 * 1024 * 1024).fill(213) },
    { path: 'pagefind.js', content: Buffer.from('export const marker = "unchanged";') },
  ];
  try {
    const count = await writeSearchIndex(
      {
        getFiles: async () => ({ errors: [], files }),
        writeFiles: () => assert.fail('must not use the early-returning native disk API'),
      },
      root
    );
    assert.equal(count, 3);
    for (const file of files) {
      assert.deepEqual(await readFile(path.join(root, file.path)), Buffer.from(file.content));
    }
    assert.deepEqual(JSON.parse(await readFile(path.join(root, 'anglefeint.json'), 'utf8')), {
      languages: ['en', 'zh'],
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('search rejects native errors and incomplete metadata rather than publishing an empty fallback', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-search-'));
  assert.equal(path.dirname(root), os.tmpdir());
  assert.ok(path.basename(root).startsWith('anglefeint-search-'));
  try {
    for (const [result, error] of [
      [{ errors: ['native indexing failed'], files: [] }, /native indexing failed/],
      [{ errors: [], files: [] }, /did not return pagefind-entry.json/],
      [
        { errors: [], files: [{ path: 'pagefind-entry.json', content: Buffer.alloc(0) }] },
        SyntaxError,
      ],
    ]) {
      await assert.rejects(writeSearchIndex({ getFiles: async () => result }, root), error);
      await assert.rejects(readFile(path.join(root, 'anglefeint.json')), { code: 'ENOENT' });
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('search indexes only opted-in articles, supports empty and disabled sites', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-search-'));
  assert.equal(path.dirname(root), os.tmpdir());
  assert.ok(path.basename(root).startsWith('anglefeint-search-'));
  function build(folder, enabled = true) {
    return search({ enabled }).hooks['astro:build:done']({
      dir: pathToFileURL(`${folder}${path.sep}`),
      logger: { info() {} },
    });
  }
  try {
    for (const [name, html] of Object.entries({
      'article.html':
        '<html lang="zh"><div data-anglefeint-search><h1 data-pagefind-body>中文标题</h1><p data-pagefind-body>正文关键词</p><aside>decoration</aside></div></html>',
      'hidden.html': '<html lang="en"><h1 data-pagefind-body>Excluded article</h1></html>',
      'index.html': '<html lang="en"><h1>Home page</h1></html>',
    })) {
      await writeFile(path.join(root, name), html);
    }
    await build(root);
    const manifest = JSON.parse(
      await readFile(path.join(root, 'pagefind/anglefeint.json'), 'utf8')
    );
    assert.deepEqual(manifest.languages, ['zh']);
    const entry = JSON.parse(
      await readFile(path.join(root, 'pagefind/pagefind-entry.json'), 'utf8')
    );
    assert.equal(entry.languages.zh.page_count, 1);
    const empty = path.join(root, 'empty');
    await mkdir(empty);
    await writeFile(
      path.join(empty, 'index.html'),
      '<html lang="en"><h1>Do not index home</h1></html>'
    );
    await build(empty);
    assert.deepEqual(
      JSON.parse(await readFile(path.join(empty, 'pagefind/anglefeint.json'), 'utf8')).languages,
      []
    );
    const disabled = path.join(root, 'disabled');
    await mkdir(disabled);
    await build(disabled, false);
    await assert.rejects(readFile(path.join(disabled, 'pagefind/anglefeint.json')), {
      code: 'ENOENT',
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

import { lookupKey } from '../packages/theme/src/search/client.js';
import { siteFile } from '../packages/theme/src/scripts/data-terminal/site-search.js';
import { createDataTerminalSession } from '../packages/theme/src/scripts/data-terminal/session.js';
import { resolveRoute } from '../packages/theme/src/scripts/data-terminal/navigation/parse.js';
import { visibleRecords } from '../packages/theme/src/scripts/data-terminal/model.js';

test('site lookup accepts text, slugs, paths, hashes and terminal aliases', () => {
  for (const [input, key] of [
    ['AI is not a God', 'AI is not a God'],
    ['start-here.md', 'start-here'],
    ['/zh/blog/why-fragments-starcraft/#section', 'why-fragments-starcraft'],
    ['https://example.org/en/fragments/#Ab12CD34', 'Ab12CD34'],
    ['fragment-Ab12CD34.md', 'Ab12CD34'],
    ['#files/topic?record=AF-000001', 'AF-000001'],
    ['AF-000001.url', 'AF-000001'],
    ['AF-00071.url', 'AF-00071'],
  ]) {
    assert.equal(lookupKey(input), key);
  }
});

test('terminal uses ranked site results, restores a selected file, completes and reads it without modifying the collection', async () => {
  const records = [{ recordId: 'AF-000001', category: 'ai', title: 'AI', tags: [], related: [] }];
  function hit(url) {
    return siteFile(
      { url, meta: { title: 'Guide' }, content: 'Example body' },
      records,
      'https://example.org'
    );
  }
  const files = [
    hit('/en/fragments/Ab12CD34/'),
    hit('/en/blog/start-here/'),
    hit('/en/dldata/AF-000001/'),
  ];
  assert.equal(hit('https://elsewhere.example/blog/page/'), undefined);
  assert.equal(files[2], records[0]);
  const siteSearch = {
    load: async (query) => {
      assert.equal(query, 'AI is not a God');
      return files;
    },
    results: () => files,
  };
  let state = {};
  const session = createDataTerminalSession({
    records,
    siteSearch,
    labels: { results: 'results' },
    getState: () => state,
    onState: (next) => {
      state = next;
    },
  });
  await session.execute('search AI is not a God');
  assert.deepEqual(visibleRecords(records, state), files);
  state = resolveRoute(
    { query: state.query, currentId: 'start-here.md' },
    { records, topics: [], siteSearch }
  );
  assert.equal(state.currentId, 'start-here.md');
  assert.equal(session.complete('vi start-'), 'vi start-here.md');
  assert.equal((await session.execute('vi')).reader.content, 'Example body');
  assert.equal((await session.execute('vi fragment-Ab12CD34.md')).reader.content, 'Example body');
  assert.equal(records.length, 1);
});

test('a search hash cannot activate an independent search when site search is disabled', () => {
  const records = [{ recordId: 'AF-000001', category: 'ai', title: 'AI', tags: [], related: [] }];
  const state = resolveRoute({ query: 'AI' }, { records, topics: [] });
  assert.equal(state.mode, 'browse');
  assert.equal(state.query, '');
});
