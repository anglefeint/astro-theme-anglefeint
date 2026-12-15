import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment, DomNode } from './fixtures/native-dom.mjs';
import { sourceWindowTemplate } from './fixtures/data-source-window.mjs';
import { createNativeExplorer } from '../packages/theme/src/scripts/data-terminal/explorer.js';
import { createSourceTabs } from '../packages/theme/src/scripts/data-terminal/tabs.js';
import { getDataLabels } from '../packages/theme/src/scripts/data-terminal/labels.js';
import { createDataTerminalSession } from '../packages/theme/src/scripts/data-terminal/session.js';

// Extend only this test's native fixture for data attributes and SVG, without a browser.
function environment(t) {
  const f = nativeEnvironment(t);
  const matches = DomNode.prototype.matches;
  DomNode.prototype.matches = function (selector) {
    const attr = /^\[data-([\w-]+)\]$/.exec(selector);
    if (attr) return attr[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()) in this.dataset;
    return matches.call(this, selector);
  };
  f.cleanup.push(() => {
    DomNode.prototype.matches = matches;
  });
  f.document.createElementNS = (_, tag) => f.node(tag);
  return f;
}
const records = [
  {
    recordId: 'AF-000001',
    title: 'First',
    category: 'computing',
    tags: ['history'],
    related: ['AF-000002'],
    sourceUrl: 'https://source.test/1',
    type: 'PAPER',
  },
  {
    recordId: 'AF-000002',
    title: 'Second',
    category: 'networks',
    tags: ['history'],
    related: [],
    sourceUrl: 'https://source.test/2',
    type: 'WEBSITE',
    openMode: 'external',
  },
  {
    recordId: 'AF-000003',
    title: 'Unrelated',
    category: 'networks',
    tags: [],
    related: [],
    sourceUrl: 'https://source.test/3',
    type: 'WEBSITE',
  },
];
function dispatch(host, target, name, extra = {}) {
  const event = new globalThis.Event(name, { cancelable: true });
  Object.defineProperty(event, 'target', { value: target });
  Object.assign(event, extra);
  host.dispatchEvent(event);
  return event;
}

test('native file and relation tools share window lifecycle without creating live iframes', async (t) => {
  const f = environment(t),
    root = f.node('main'),
    bar = f.node('div');
  const abort = new globalThis.AbortController(),
    commands = [];
  let state = { currentId: records[0].recordId, category: '', mode: 'browse', cwd: '/dldata' };
  let tabs;
  let mobile = false;
  const explorer = createNativeExplorer({
    isMobile: () => mobile,
    signal: abort.signal,
    records,
    locale: 'en',
    labels: getDataLabels('en'),
    base: '/en/dldata/',
    getState: () => state,
    onSelect: (id) => {
      state = { ...state, currentId: id };
      tabs?.refresh();
    },
    onView: (atlasView) => {
      state = { ...state, atlasView };
      tabs?.refresh();
    },
    execute: (command) => {
      commands.push(command);
    },
    openWindow: (kind) => tabs.open({ recordId: `tool-${kind}`, title: kind, native: kind }),
  });
  tabs = createSourceTabs({
    root,
    bar,
    template: sourceWindowTemplate(f),
    mountNative: explorer.mount,
    labels: getDataLabels('en'),
    signal: abort.signal,
    onActivate: (id) => tabs.focus(id),
  });
  f.cleanup.push(() => {
    tabs.dispose();
    abort.abort();
  });
  assert.equal(tabs.size, 0);
  explorer.open('files');
  const files = tabs.getWindow('tool-files');
  const host = files.querySelector('[data-source-frames]');
  assert.equal(host.querySelectorAll('iframe').length, 0);
  assert.equal(files.querySelector('[data-source-frame]').parentNode, undefined);
  let rows = host.querySelectorAll('[data-file-id]');
  assert.equal(rows.length, 3);
  dispatch(host, rows[0], 'keydown', { key: 'ArrowDown' });
  assert.equal(rows[1].getAttribute('aria-pressed'), 'true');
  dispatch(host, rows[1], 'keydown', { key: 'Enter' });
  assert.deepEqual(commands, ['open AF-000002']);
  dispatch(host, rows[1], 'click');
  assert.deepEqual(commands, ['open AF-000002']);
  dispatch(host, rows[1], 'dblclick');
  assert.equal(commands.length, 2); // Double-click opens; a single click only selects.
  mobile = true;
  dispatch(host, rows[1], 'click');
  dispatch(host, rows[1], 'dblclick');
  assert.deepEqual(commands.splice(2), ['open AF-000002']);
  mobile = false;
  const link = host.querySelectorAll('a')[0];
  assert.equal(link.href, records[1].sourceUrl);
  assert.equal(link.target, '_blank');
  const graphButton = host
    .querySelectorAll('button')
    .find((button) => button.dataset.explorerAction === 'graph');
  dispatch(host, graphButton, 'click');
  assert.equal(tabs.size, 2);
  const graph = tabs.getWindow('tool-graph');
  assert.ok(files.open && graph.open);
  const graphHost = graph.querySelector('[data-source-frames]');
  assert.equal(graphHost.querySelectorAll('iframe').length, 0);
  const nodes = graphHost.querySelectorAll('.dt-relation-node');
  assert.equal(nodes.length, 3);
  assert.ok(graphHost.textContent.includes('Unrelated'));
  assert.ok(graphHost.textContent.includes('Indexed relationships between works'));
  assert.equal(graphHost.querySelectorAll('line').length, 1);
  dispatch(
    graphHost,
    nodes.find((node) => node.dataset.value === 'AF-000001'),
    'click'
  );
  assert.equal(state.currentId, 'AF-000001');
  assert.ok(graphHost.textContent.includes('Curated relation'));
  assert.equal(host.querySelectorAll('[data-file-id]')[0].getAttribute('aria-pressed'), 'true');
  assert.equal(commands.length, 2); // Pivoting explores the index without opening a source.
  await tabs.command('minimize', 'tool-graph');
  tabs.focus('tool-files');
  assert.ok(graph.hasAttribute('data-source-minimized'));
  tabs.focus('tool-graph');
  assert.ok(!graph.hasAttribute('data-source-minimized'));
  state = { ...state, category: 'networks', cwd: '/dldata/networks' };
  tabs.refresh();
  rows = host.querySelectorAll('[data-file-id]');
  assert.equal(rows.length, 2);
  const directories = host
    .querySelectorAll('button')
    .filter((node) => node.dataset.explorerAction === 'directory');
  assert.deepEqual(directories.map((node) => node.dataset.value).sort(), ['computing', 'networks']);
  assert.ok(!host.textContent.includes('/dldata'));
  dispatch(host, directories[0], 'click');
  assert.equal(commands.at(-1), `cd /dldata/${directories[0].dataset.value}`);
  tabs.close('tool-graph');
  assert.ok(files.open);
  tabs.close('tool-files');
  explorer.open('files');
  assert.ok(!tabs.getWindow('tool-files').hasAttribute('data-positioned'));
  const remounted = tabs.getWindow('tool-files').querySelector('[data-source-frames]');
  const dir = remounted
    .querySelectorAll('button')
    .find((node) => node.dataset.explorerAction === 'directory');
  const before = commands.length;
  abort.abort();
  dispatch(remounted, dir, 'click');
  assert.equal(commands.length, before); // Cached-page disposal releases native panel listeners too.
});

test('files and graph commands validate IDs, use the shared session and support completion', async () => {
  const calls = [],
    state = { currentId: 'AF-000001', category: '', mode: 'browse' };
  const session = createDataTerminalSession({
    records,
    labels: getDataLabels('en'),
    getState: () => state,
    onState() {},
    tools: { open: (...args) => calls.push(args) },
  });
  await session.execute('files');
  await session.execute('graph AF-000002');
  await session.execute('graph AF-999999');
  await session.execute('files invalid');
  assert.deepEqual(calls, [
    ['files', undefined],
    ['graph', 'AF-000002'],
  ]);
  assert.equal(session.complete('gra'), 'graph');
  assert.equal(session.complete('fil'), 'files');
});

test('topic maps retain the full structure, scroll and collapsed branches when selecting a leaf or filtering the index', (t) => {
  const f = environment(t),
    host = f.node('div');
  const abort = new globalThis.AbortController();
  t.after(() => abort.abort());
  const topicRecords = records.map((record) => ({
    ...record,
    category: 'networks',
    published: '1950',
  }));
  const topics = [
    {
      id: 'network',
      category: 'networks',
      rootId: 'root',
      recordIds: topicRecords.map((r) => r.recordId),
      entityIds: ['root', 'branch'],
      views: [
        { id: 'structure', type: 'tree' },
        { id: 'chronology', type: 'timeline' },
        { id: 'connections', type: 'graph' },
      ],
    },
  ];
  const knowledge = {
    entities: [
      { id: 'root', kind: 'concept', label: 'Whole topic' },
      { id: 'branch', kind: 'concept', label: 'Branch' },
    ],
    relations: [
      { from: 'branch', to: 'root', type: 'belongs_to' },
      ...topicRecords.map((record) => ({
        from: record.recordId,
        to: 'branch',
        type: 'belongs_to',
      })),
    ],
  };
  let state = { category: 'networks', mode: 'browse', currentId: 'AF-000001' };
  const panel = createNativeExplorer({
    records: topicRecords,
    topics,
    knowledge,
    locale: 'en',
    labels: getDataLabels('en'),
    base: '/en/dldata/',
    signal: abort.signal,
    getState: () => state,
    execute() {},
    openWindow() {},
    onSelect(id) {
      state = { ...state, nodeId: id, recordFilter: ['AF-000003'], currentId: 'AF-000003' };
      panel.render();
    },
  }).mount('graph', host);
  panel.render();
  const tree = host.querySelector('.dt-atlas-tree');
  const branch = tree.querySelectorAll('details')[0];
  branch.open = false;
  tree.scrollTop = 132;
  const leaf = tree.querySelectorAll('button').find((node) => node.dataset.value === 'AF-000003');
  dispatch(host, leaf, 'click');
  assert.equal(host.querySelector('.dt-atlas-tree'), tree);
  assert.equal(branch.open, false);
  assert.equal(tree.scrollTop, 132);
  assert.equal(leaf.getAttribute('aria-pressed'), 'true');
  assert.equal(tree.querySelectorAll('button').length, 3);
  assert.equal(host.querySelector('select'), null);
  assert.equal(
    host.querySelectorAll('button').filter((node) => node.dataset.explorerAction === 'atlas-view')
      .length,
    3
  );
  state = { ...state, atlasView: 'chronology' };
  panel.render();
  const timeline = host.querySelector('.dt-atlas-timeline');
  assert.equal(timeline.querySelectorAll('button').length, 3);
  state = { ...state, currentId: 'AF-000001', nodeId: '', recordFilter: undefined };
  panel.render();
  assert.equal(host.querySelector('.dt-atlas-timeline'), timeline);
  state = { ...state, atlasView: 'connections' };
  panel.render();
  const network = host.querySelector('.dt-atlas-network');
  assert.equal(network.querySelectorAll('button').length, 3);
  state = { ...state, currentId: 'AF-000003', nodeId: 'branch', recordFilter: ['AF-000003'] };
  panel.render();
  assert.equal(host.querySelector('.dt-atlas-network'), network);
  assert.equal(network.querySelectorAll('button').length, 3);
});

test('a declared lineage renders only its works in vertical stages with an independent introduction', (t) => {
  const f = environment(t),
    host = f.node('div'),
    abort = new globalThis.AbortController();
  t.after(() => abort.abort());
  const works = records.map((record) => ({ ...record, category: 'ai' }));
  const topics = [
    {
      id: 'ai',
      category: 'ai',
      recordIds: works.map((record) => record.recordId),
      views: [
        {
          id: 'connections',
          type: 'graph',
          layout: 'lineage',
          stages: [
            { title: 'Introduction', recordIds: ['AF-000001'] },
            { title: 'Learning', recordIds: ['AF-000002', 'AF-000003'] },
          ],
        },
      ],
    },
  ];
  let state = { category: 'ai', currentId: 'AF-000001' };
  const panel = createNativeExplorer({
    records: works,
    topics,
    locale: 'en',
    labels: getDataLabels('en'),
    base: '/en/dldata/',
    signal: abort.signal,
    getState: () => state,
    onSelect() {},
    onView() {},
    execute() {},
    openWindow() {},
  }).mount('graph', host);
  panel.render();
  const canvas = host.querySelector('.dt-atlas-lineage');
  assert.equal(canvas.dataset.mapWidth, '640');
  assert.equal(canvas.dataset.fitWidth, 'true');
  assert.equal(canvas.querySelectorAll('.dt-relation-node').length, 3);
  assert.deepEqual(
    canvas.querySelectorAll('.dt-atlas-stage').map((node) => node.textContent),
    ['Introduction', 'Learning']
  );
  assert.equal(
    canvas.querySelectorAll('.dt-relation-node')[0].style.getPropertyValue('--node-x'),
    '50%'
  );
  assert.equal(
    host.querySelector('.dt-atlas-view-buttons').children[0].textContent,
    'Intellectual lineage'
  );
  state = { ...state, currentId: 'AF-000003' };
  panel.render();
  assert.equal(host.querySelector('.dt-atlas-lineage'), canvas);
  assert.equal(
    canvas.querySelectorAll('.dt-relation-node')[2].getAttribute('aria-pressed'),
    'true'
  );
});

test('universe collections show continuity in the file index and grouped atlas without a timeline', (t) => {
  const f = environment(t);
  const abort = new globalThis.AbortController();
  t.after(() => abort.abort());
  const universeRecords = records.map((record, i) => ({
    ...record,
    category: 'universe',
    continuity: i === 0 ? ['Film Canon', 'Game Canon'] : i === 1 ? ['Game Canon'] : ['Real World'],
  }));
  const topics = [
    {
      id: 'universe',
      category: 'universe',
      title: 'Universe',
      kind: 'universe',
      collection: '005',
      recordIds: universeRecords.map((record) => record.recordId),
      views: [{ id: 'structure', type: 'tree' }],
    },
  ];
  const explorer = createNativeExplorer({
    records: universeRecords,
    topics,
    locale: 'en',
    labels: getDataLabels('en'),
    base: '/en/dldata/',
    signal: abort.signal,
    getState: () => ({ category: 'universe', mode: 'browse', currentId: 'AF-000001' }),
    execute() {},
    openWindow() {},
  });
  const files = f.node('div');
  explorer.mount('files', files).render();
  assert.equal(
    files.querySelector('.dt-collection-code').textContent,
    'COLLECTION 005 // UNIVERSE COLLECTION'
  );
  assert.deepEqual(
    files.querySelectorAll('.dt-continuity').map((node) => node.textContent),
    ['Film Canon · Game Canon', 'Game Canon', 'Real World']
  );
  const atlas = f.node('div');
  explorer.mount('graph', atlas).render();
  assert.equal(atlas.querySelectorAll('.dt-continuity').length, 3);
  assert.equal(atlas.querySelector('.dt-atlas-timeline'), null);
  assert.equal(atlas.querySelector('.dt-atlas-tree').querySelectorAll('button').length, 3);
});
