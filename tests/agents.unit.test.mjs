import test from 'node:test';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, readdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { defineThemeConfig } from '../packages/theme/src/project/defaults.ts';
import { prepareAgents } from '../packages/theme/src/machine/agents.mjs';
import { createTools, registerTools } from '../packages/theme/src/scripts/webmcp/index.js';
import { generateMachineReadable } from '../packages/theme/src/machine/generate.mjs';

test('existing config stays opt-in and switches are independent', () => {
  assert.equal(defineThemeConfig({}).site.webMcp.enabled, false);
  assert.equal(defineThemeConfig({ site: { webMcp: { enabled: true } } }).site.ard.enabled, false);
  assert.equal(defineThemeConfig({ site: { ard: { enabled: true } } }).site.webMcp.enabled, false);
  assert.throws(() => defineThemeConfig({ site: { ard: { enabled: 'false' } } }), /boolean/);
});
test('registration is lazy, bounded and limited to public article IDs', async () => {
  let reads = 0;
  const calls = [];
  const tools = createTools({
    kinds: ['article', 'fragment'],
    origin: 'https://example.org',
    searchIndex: async (query) => {
      assert.equal(query, '你好');
      return [
        {
          data: async () => ({
            url: '/zh-hant/fragments/testtest/',
            meta: { title: 'Hello' },
            content: '你好',
          }),
        },
      ];
    },
    loadIndex: async () => {
      reads++;
      return [
        { kind: 'article', title: '第一篇', id: '/zh-hant/post/index.md' },
        { kind: 'fragment', description: '你好', id: 'testtest' },
      ];
    },
    readMarkdown: async (id) => {
      calls.push(id);
      return 'x'.repeat(12001);
    },
  });
  const registered = [];
  const host = {
    registerTool(tool) {
      registered.push(tool);
    },
  };
  await registerTools(host, tools);
  await registerTools(host, tools);
  assert.equal(registered.length, 4);
  assert.equal(reads, 0);
  async function run(name, args) {
    return JSON.parse(await tools.find((t) => t.name === name).execute(args));
  }
  assert.equal((await run('search_site', { query: '你好' })).items[0].kind, 'fragment');
  assert.equal((await run('list_fragments')).total, 1);
  const {
    items: [{ id }],
  } = await run('list_articles');
  await assert.rejects(run('list_articles', { limit: 50 }));
  await assert.rejects(run('search_site', { query: ' ' }));
  await assert.rejects(run('get_article', { id: 'https://other.invalid/' }));
  assert.deepEqual(calls, []);
  assert.equal((await run('get_article', { id })).nextOffset, 12000);
  assert.equal((await run('get_article', { id, offset: 12000 })).markdown, 'x');
  assert.deepEqual(calls, [id, id]);
});

test('DL Data navigation accepts only active public records and preserves directed links', async () => {
  let loads = 0;
  const routes = [];
  const tools = createTools({
    kinds: [],
    loadPublic: () => {
      loads++;
      return {
        base: '/zh-hant/dldata/',
        records: ['AF-1', 'AF-2'].map((recordId) => ({
          recordId,
          title: 'Alpha',
          tags: [],
          directories: ['ai'],
        })),
        topics: [{ category: 'ai', title: 'AI' }],
        knowledge: {
          entities: [],
          relations: [
            { from: 'AF-1', to: 'AF-2', type: 'cites' },
            { from: 'AF-2', to: 'AF-3', type: 'extends' },
          ],
        },
      };
    },
    navigate: (path) => routes.push(path),
  });
  assert.equal(loads, 0);
  async function run(name, args) {
    return JSON.parse(await tools.find((t) => t.name === name).execute(args));
  }
  assert.equal((await run('list_collections')).items[0].count, 2);
  assert.deepEqual(
    tools.filter((t) => t.name.startsWith('search')).map((t) => t.name),
    ['search_site']
  );
  assert.equal((await run('get_record', { id: 'AF-1' })).title, 'Alpha');
  assert.deepEqual((await run('get_relations', { id: 'AF-2' })).items, [
    { from: 'AF-1', to: 'AF-2', type: 'cites', label: 'Alpha' },
  ]);
  for (const id of ['U-personal', 'AF-3', '../other', 'https://other.invalid/']) {
    await assert.rejects(run('open_record', { id }));
  }
  await run('open_record', { id: 'AF-2' });
  assert.deepEqual(routes, ['/zh-hant/dldata/AF-2/']);
  assert.equal(loads, 1);
});

test('static exports honor subpaths, locale, noindex, toggles, repeated builds and file ownership', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'agents-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  function read(file) {
    return readFile(path.join(dir, file), 'utf8');
  }
  const options = {
    dir,
    base: '/project/',
    site: 'https://example.org',
    manifestPath: path.join(dir, 'cache.json'),
    agents: {
      defaultLocale: 'en',
      locales: ['zh-hant', 'en'],
      dlData: true,
      webMcp: true,
      ard: true,
    },
  };
  await mkdir(path.join(dir, 'zh-hant'));
  const markup =
    '<html lang="zh-Hant"><head><link rel="canonical" href="https://example.org/project/zh-hant/"></head><body><article data-machine-readable data-machine-locale="zh-hant"><h1>你好</h1><div class="ai-prose-body">A</div></article></body></html>';
  await writeFile(path.join(dir, 'zh-hant/index.html'), markup);
  await mkdir(path.join(dir, 'zh-hant/dldata'));
  await writeFile(
    path.join(dir, 'zh-hant/dldata/index.html'),
    '<html><head></head><body><script id="dl-data-payload" type="application/json">{}</script></body></html>'
  );
  await writeFile(
    path.join(dir, 'zh-hant/excluded.html'),
    markup
      .replace('<head>', '<head><meta name="robots" content="noindex">')
      .replace('你好', 'private')
  );
  await generateMachineReadable(options);
  const first = await read('zh-hant/index.html');
  assert.match(first, /rel="ard" href="\/project\/\.well-known\/ard.json"/);
  assert.match(
    first,
    /document.modelContext.*navigator.modelContext.*import\("\/project\/_agents\/webmcp-/
  );
  const loader = first.match(
    /<script type="module" data-anglefeint-machine="webmcp">([^<]+)<\/script>/
  )[1];
  assert.equal(runInNewContext(loader, { document: {}, navigator: {} }), undefined);
  assert.doesNotMatch(await read('zh-hant/excluded.html'), /modelContext/);
  const catalog = (await readdir(path.join(dir, '_agents'))).find((f) => f.startsWith('zh-hant-'));
  assert.doesNotMatch(await read('_agents/' + catalog), /private/);
  await generateMachineReadable(options);
  assert.equal(await read('zh-hant/index.html'), first);
  assert.match(await read('_agents/dldata/SKILL.md'), /example.org\/project\/zh-hant\/dldata\//);
  options.agents.dlData = false;
  await generateMachineReadable(options);
  await assert.rejects(read('_agents/dldata/SKILL.md'), { code: 'ENOENT' });
  assert.doesNotMatch(await read('zh-hant/dldata/index.html'), /"dlData":true/);
  options.agents.ard = false;
  await generateMachineReadable(options);
  assert.doesNotMatch(await read('zh-hant/index.html'), /rel="ard"/);
  await assert.rejects(read('.well-known/ard.json'), { code: 'ENOENT' });
  options.agents.webMcp = false;
  await generateMachineReadable(options);
  assert.doesNotMatch(await read('zh-hant/index.html'), /modelContext/);
  await assert.rejects(read('_agents/' + catalog), { code: 'ENOENT' });
  await writeFile(path.join(dir, '.well-known/ard.json'), 'user');
  options.agents.ard = true;
  await assert.rejects(generateMachineReadable(options), /conflicts/);
  assert.equal(await read('.well-known/ard.json'), 'user');
});

test('ARD destinations and tool names follow localized exports, search, Fragments and DL Data', async () => {
  function publicURL(file) {
    return 'https://example.org/site/' + file;
  }
  const posts = [
    { kind: 'article', markdownURL: publicURL('zh-hant/blog/a/index.md'), title: 'Title' },
    {
      kind: 'fragments',
      feedURL: publicURL('zh-hant/fragments/'),
      markdownURL: publicURL('zh-hant/fragments/index.md'),
      entries: [{ id: 'ABCD1234', body: 'text' }],
    },
  ];
  const groups = new Map([
    ['zh-hant', posts],
    ['de', posts],
  ]);
  const pages = [
    { file: 'zh-hant/blog/index.html', clean: '<html></html>' },
    { file: 'zh-hant/dldata/index.html', clean: '<script id="dl-data-payload"></script>' },
    {
      file: 'en/dldata/index.html',
      clean: '<meta name="robots" content="noindex"><script id="dl-data-payload"></script>',
    },
  ];
  const options = {
    defaultLocale: 'zh-hant',
    locales: ['zh-hant', 'en'],
    ard: true,
    webMcp: true,
    fragments: true,
    dlData: true,
    search: true,
  };
  for (const flags of [
    {},
    { search: false },
    { fragments: false, dlData: false },
    { webMcp: false },
  ]) {
    const config = { ...options, ...flags };
    const outputs = new Map();
    const head = await prepareAgents({
      options: config,
      groups,
      pages,
      outputs,
      publicURL,
      title: 'Test',
    });
    const { entries } = JSON.parse(outputs.get('.well-known/ard.json'));
    assert.equal(entries.length, 1 + Number(config.fragments) + Number(config.dlData));
    const capabilities = new Set(entries.flatMap((e) => e.capabilities));
    for (const entry of entries) {
      assert.deepEqual(Object.keys(entry.metadata), ['zh-hant']);
      const skill = outputs.get(entry.url.slice(publicURL('').length));
      assert.ok(skill.includes(entry.metadata['zh-hant']));
      assert.equal(skill.includes('WebMCP'), config.webMcp);
    }
    assert.equal(capabilities.has('search_site'), config.webMcp && config.search);
    assert.equal(capabilities.has('list_fragments'), config.webMcp && config.fragments);
    assert.equal(capabilities.has('open_record'), config.webMcp && config.dlData);
    const html = head(pages[1]);
    if (!config.webMcp) {
      assert.doesNotMatch(html, /modelContext/);
      assert.ok([...outputs.keys()].every((key) => !key.endsWith('.js')));
      continue;
    }
    const args = JSON.parse(html.match(/m\.mount\((.*?)\)\)/)[1]);
    const tools = createTools({ ...args, loadPublic: args.dlData ? () => ({}) : undefined });
    assert.deepEqual(
      new Set(tools.map((t) => t.name)),
      new Set([...capabilities].filter((c) => c.includes('_')))
    );
    assert.ok(![...outputs.keys()].some((key) => key.startsWith('_agents/de-')));
  }
});

test('search_site pages Pagefind ranks before fetching details and keeps public IDs', async () => {
  const origin = 'https://example.org';
  const reads = [];
  const tools = createTools({
    kinds: ['article'],
    origin,
    searchBundle: '/site/pagefind/',
    searchIndex: async (term, bundle) => {
      assert.equal(term, 'body only');
      assert.equal(bundle, '/site/pagefind/');
      return ['fragments/ABCDEFGH', 'dldata/AF-000001', 'blog/start-here'].map((path) => ({
        data: async () => {
          reads.push(path);
          return { url: '/site/en/' + path + '/', meta: { title: path }, content: term };
        },
      }));
    },
    loadIndex: async () => [
      {
        kind: 'article',
        url: origin + '/site/en/blog/start-here/',
        id: '/site/en/blog/start-here/index.md',
      },
    ],
    readMarkdown: async (id) => id,
  });
  async function run(name, args) {
    return JSON.parse(await tools.find((t) => t.name === name).execute(args));
  }
  const result = await run('search_site', { query: 'body only', offset: 1, limit: 2 });
  assert.equal(result.total, 3);
  assert.deepEqual(reads, ['dldata/AF-000001', 'blog/start-here']);
  assert.deepEqual(
    result.items.map((i) => i.id),
    ['AF-000001', '/site/en/blog/start-here/index.md']
  );
  assert.equal((await run('get_article', { id: result.items[1].id })).markdown, result.items[1].id);
});
