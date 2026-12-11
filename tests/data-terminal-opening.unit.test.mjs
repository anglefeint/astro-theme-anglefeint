import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  launchSource,
  opensExternally,
  sourceUrl,
  usesPdfViewer,
  usesLocalReader,
} from '../packages/theme/src/scripts/data-terminal/opening.js';
import { createDataTerminalSession } from '../packages/theme/src/scripts/data-terminal/session.js';
import { initialState } from '../packages/theme/src/scripts/data-terminal/model.js';

test('opening policy uses a new tab for external sources and the chosen preview for iframe sources', () => {
  const frame = {
    recordId: 'A',
    sourceUrl: 'https://source.test/a',
    previewUrl: 'https://source.test/read',
  };
  const external = { ...frame, openMode: 'external' };
  const embeds = [],
    tabs = [];
  assert.equal(opensExternally(frame), false);
  assert.equal(sourceUrl(frame), frame.previewUrl);
  assert.equal(
    launchSource(frame, { embed: (r) => embeds.push(r), external: (url) => tabs.push(url) }),
    'iframe'
  );
  assert.equal(
    launchSource(external, { embed: (r) => embeds.push(r), external: (url) => tabs.push(url) }),
    'external'
  );
  assert.deepEqual(embeds, [frame]);
  assert.deepEqual(tabs, [external.previewUrl]);
});

test('external command opening occurs before async directory work to preserve user activation', async () => {
  const records = [
    {
      recordId: 'AF-000001',
      title: 'Frame',
      category: 'ai',
      sourceUrl: 'https://source.test/frame',
      tags: [],
      related: [],
    },
    {
      recordId: 'AF-000002',
      title: 'External',
      category: 'networks',
      sourceUrl: 'https://source.test/external',
      openMode: 'external',
      tags: [],
      related: [],
    },
  ];
  let state = initialState(records);
  const order = [];
  const session = createDataTerminalSession({
    records,
    labels: {},
    getState: () => state,
    onState: (next) => {
      state = next;
      order.push('state');
    },
    windowCommands: {
      reveal: (record) =>
        launchSource(record, {
          embed: () => order.push('iframe'),
          external: (url) => order.push(url),
        }),
    },
  });
  const pending = session.execute('open AF-000002');
  assert.deepEqual(order, [records[1].sourceUrl]);
  await pending;
  assert.deepEqual(order, [records[1].sourceUrl, 'state']);
  assert.equal(state.currentId, 'AF-000002');
});

test('sandbox-incompatible PDF links always open externally, including query strings and preview URLs', () => {
  for (const url of ['https://source.test/a.pdf', 'https://source.test/a.PDF?download=1#page=2']) {
    const calls = [];
    const record = {
      sourceUrl: 'https://source.test/article',
      previewUrl: url,
      openMode: 'iframe',
    };
    assert.equal(
      launchSource(record, {
        embed: () => assert.fail('PDF must not create a frame'),
        external: (href) => calls.push(href),
      }),
      'external'
    );
    assert.deepEqual(calls, [url]);
  }
  assert.equal(opensExternally({ sourceUrl: 'https://source.test/a.pdf' }), true);
  assert.equal(opensExternally({ sourceUrl: 'https://source.test/?q=a.pdf.other' }), false);
});

test('verified public PDF readers embed, while external and personal policies remain enforced', () => {
  const record = {
    sourceUrl: 'https://source.test/original',
    previewUrl: 'https://university.test/paper.pdf',
    previewFormat: 'pdf',
    openMode: 'iframe',
  };
  assert.equal(usesPdfViewer(record), true);
  assert.equal(opensExternally(record), false);
  let embedded;
  assert.equal(launchSource(record, { embed: (value) => (embedded = value) }), 'iframe');
  assert.equal(embedded, record);
  assert.equal(opensExternally({ ...record, openMode: 'external' }), true);
  assert.equal(usesPdfViewer({ ...record, personal: true }), false);
  assert.equal(opensExternally({ ...record, personal: true }), true);
});

test('controlled readers retain iframe opening without opting into a native PDF plugin', () => {
  for (const reader of ['pdf', 'scan', 'text']) {
    const record = {
      sourceUrl: 'https://source.test/paper.pdf',
      previewFormat: 'pdf',
      openMode: 'iframe',
      reader,
    };
    assert.equal(usesLocalReader(record), true);
    assert.equal(usesPdfViewer(record), false);
    assert.equal(opensExternally(record), false);
    assert.equal(usesLocalReader({ ...record, personal: true }), false);
    assert.equal(opensExternally({ ...record, personal: true }), true);
    assert.equal(opensExternally({ ...record, openMode: 'external' }), true);
  }
});
