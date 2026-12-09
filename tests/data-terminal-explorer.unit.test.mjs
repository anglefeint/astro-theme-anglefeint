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
  let state = { currentId: records[0].recordId, category: '', mode: 'browse', cwd: '/archives' };
  let tabs;
  const explorer = createNativeExplorer({
    signal: abort.signal,
    records,
    locale: 'en',
    labels: getDataLabels('en'),
    base: '/en/data/',
    getState: () => state,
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
  assert.equal(nodes.length, 2);
  assert.ok(!graphHost.textContent.includes('Unrelated'));
  assert.ok(graphHost.textContent.includes('Shared tags'));
  dispatch(
    graphHost,
    nodes.find((node) => node.dataset.value === 'AF-000001'),
    'click'
  );
  assert.ok(graphHost.textContent.includes('Curated relation'));
  assert.equal(commands.length, 1); // Pivoting explores the index without opening a source.
  await tabs.command('minimize', 'tool-graph');
  tabs.focus('tool-files');
  assert.ok(graph.hasAttribute('data-source-minimized'));
  tabs.focus('tool-graph');
  assert.ok(!graph.hasAttribute('data-source-minimized'));
  state = { ...state, category: 'networks', cwd: '/archives/networks' };
  tabs.refresh();
  rows = host.querySelectorAll('[data-file-id]');
  assert.equal(rows.length, 2);
  const directory = host
    .querySelectorAll('button')
    .find((node) => node.dataset.explorerAction === 'directory');
  dispatch(host, directory, 'click');
  assert.equal(commands.at(-1), 'cd /archives');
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
