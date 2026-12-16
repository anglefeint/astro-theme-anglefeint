import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyPersonal,
  validatePersonal,
  exportKnowledge,
  importKnowledge,
} from '../packages/theme/src/scripts/data-terminal/personal/data.js';
import { createPersonalWorkspace } from '../packages/theme/src/scripts/data-terminal/personal/workspace.js';
import { createPersonalStore } from '../packages/theme/src/scripts/data-terminal/personal/store.js';
import {
  parseRoute,
  navigationUrl,
} from '../packages/theme/src/scripts/data-terminal/navigation/index.js';
const publicData = {
  records: [{ recordId: 'AF-000001', category: 'ai', title: 'Public', tags: [], related: [] }],
  entities: [{ id: 'concept-learning', kind: 'concept', label: 'Learning' }],
  relations: [],
  topics: [],
};
function memoryStore() {
  let value,
    fail = false;
  return {
    read: async () => globalThis.structuredClone(value),
    write: async (next) => {
      if (fail) {
        throw new Error('quota');
      }
      value = globalThis.structuredClone(next);
    },
    close: async () => {},
    get value() {
      return value;
    },
    set fail(value) {
      fail = value;
    },
  };
}
test('personal commands persist, reload, edit, link public concepts and leave public data unchanged', async () => {
  const store = memoryStore(),
    abort = new globalThis.AbortController(),
    changes = [];
  const api = createPersonalWorkspace({
    publicData,
    signal: abort.signal,
    store,
    doc: {},
    onChange: (data) => changes.push(data),
  });
  await api.ready;
  const original = globalThis.structuredClone(publicData);
  await api.execute('topic', ['research', 'My Research', 'tree']);
  const added = await api.execute('add', ['https://example.org/paper', 'Private paper']);
  assert.match(added.lines[0], /saved locally/);
  const id = store.value.records[0].recordId;
  await api.execute('link', [
    id,
    'belongs_to',
    'concept-learning',
    'https://example.org/paper',
    'curation',
  ]);
  await api.execute('edit', [id, 'Updated', 'https://example.org/revised']);
  assert.equal(store.value.records[0].title, 'Updated');
  assert.equal(store.value.records[0].openMode, 'external');
  assert.equal(store.value.topics[0].views[0].type, 'tree');
  await api.execute('topic', ['research', 'Revised Research', 'timeline']);
  assert.equal(store.value.topics[0].views[0].type, 'timeline');
  const refusal = await api.execute('edit', ['AF-000001', 'overwrite']);
  assert.match(refusal.lines[0], /read-only/);
  assert.deepEqual(publicData, original);
  const reloaded = [];
  const second = createPersonalWorkspace({
    publicData,
    signal: abort.signal,
    store,
    doc: {},
    onChange: (data) => reloaded.push(data),
  });
  await second.ready;
  assert.equal(reloaded[0].records[0].title, 'Updated');
  store.fail = true;
  const before = changes.length;
  const failure = await api.execute('add', ['https://example.org/second', 'Second']);
  assert.match(failure.lines[0], /quota/);
  assert.equal(changes.length, before);
  assert.equal(store.value.records.length, 1);
  abort.abort();
});
test('backup round trips, merges idempotently, rejects unsafe/incompatible input and never imports the public snapshot as edits', () => {
  const personal = emptyPersonal();
  personal.topics.push({
    id: 'U-TOPIC',
    category: 'user-research',
    title: 'Research',
    views: [{ id: 'default', type: 'graph' }],
  });
  personal.records.push({
    recordId: 'U-DOC',
    category: 'user-research',
    title: '<script>literal text</script>',
    sourceUrl: 'https://example.org/',
  });
  const valid = validatePersonal(personal, publicData);
  const backup = exportKnowledge(publicData, valid);
  assert.deepEqual(importKnowledge(backup, emptyPersonal(), publicData), valid);
  assert.deepEqual(importKnowledge(backup, valid, publicData), valid);
  const other = globalThis.structuredClone(valid);
  other.records[0].title = 'Other';
  assert.throws(() => importKnowledge(backup, other, publicData), /conflict/);
  assert.deepEqual(importKnowledge(backup, other, publicData, true), valid);
  for (const value of [
    'javascript:alert(1)',
    'data:text/html,x',
    'file:///etc/passwd',
    'https://user:pass@example.org',
  ]) {
    const unsafe = globalThis.structuredClone(personal);
    unsafe.records[0].sourceUrl = value;
    assert.throws(() => validatePersonal(unsafe, publicData));
  }
  const malformed = globalThis.structuredClone(personal);
  malformed.records[0].published = {};
  assert.throws(() => validatePersonal(malformed, publicData), /date/);
  assert.throws(
    () => importKnowledge('{"format":"anglefeint-knowledge","version":9}', valid, publicData),
    /version/
  );
  assert.throws(() => importKnowledge('x'.repeat(2_000_001), valid, publicData), /2 MB/);
  const collision = globalThis.structuredClone(personal);
  collision.records[0].recordId = 'AF-000001';
  assert.throws(() => validatePersonal(collision, publicData));
  assert.equal(JSON.parse(backup).public.records[0].recordId, 'AF-000001');
});
test('private identifiers, personal directory names and searches remain in fragments', () => {
  const record = { recordId: 'U-PRIVATE', personal: true };
  const state = {
    currentId: record.recordId,
    category: 'user-secret',
    mode: 'browse',
    atlasView: 'default',
    nodeId: 'U-CONCEPT',
  };
  const url = navigationUrl(state, 'files', '/zh/dldata/', 'https://example.org/zh/dldata/');
  assert.equal(url.search, '');
  assert.equal(url.pathname, '/zh/dldata/');
  assert.equal(parseRoute(url, '/zh/dldata/').currentId, 'U-PRIVATE');
  assert.equal(parseRoute(url, '/zh/dldata/').category, 'user-secret');
  const search = navigationUrl(
    { mode: 'search', query: 'private thought' },
    'files',
    '/zh/dldata/',
    url.href
  );
  assert.equal(search.search, '');
  assert.equal(parseRoute(search, '/zh/dldata/').query, 'private thought');
});
// Transaction fixture exercises commit timing, abort and cross-tab revision conflicts without a browser.
function indexedFixture() {
  let saved;
  const db = {
    createObjectStore() {},
    close() {},
    transaction(_name, mode) {
      let draft = globalThis.structuredClone(saved),
        pending = 0,
        aborted = false;
      const tx = {
        onabort() {},
        oncomplete() {},
        abort() {
          aborted = true;
          globalThis.queueMicrotask(() => tx.onabort?.());
        },
        objectStore() {
          return {
            get() {
              return request(() => draft);
            },
            put(value) {
              return request(() => {
                draft = globalThis.structuredClone(value);
                return 'personal';
              });
            },
          };
        },
      };
      function request(read) {
        pending++;
        const req = {};
        globalThis.queueMicrotask(() => {
          if (aborted) {
            return;
          }
          req.result = read();
          req.onsuccess?.();
          pending--;
          globalThis.queueMicrotask(() => {
            if (!pending && !aborted) {
              if (mode === 'readwrite') {
                saved = draft;
              }
              tx.oncomplete?.();
            }
          });
        });
        return req;
      }
      return tx;
    },
  };
  return {
    open() {
      const req = { result: db };
      globalThis.queueMicrotask(() => req.onsuccess?.());
      return req;
    },
  };
}
test('IndexedDB adapter commits atomically and refuses stale-tab overwrites', async () => {
  const indexed = indexedFixture(),
    first = createPersonalStore(indexed),
    second = createPersonalStore(indexed);
  assert.equal(await first.read(), undefined);
  assert.equal(await second.read(), undefined);
  await first.write({ value: 1 });
  await assert.rejects(second.write({ value: 2 }), /another tab/);
  assert.deepEqual(await first.read(), { value: 1 });
  assert.deepEqual(await second.read(), { value: 1 });
  await second.write({ value: 3 });
  assert.deepEqual(await first.read(), { value: 3 });
  await first.close();
  await second.close();
});

test('import picker activates immediately, validates before saving, and export includes both ownership layers', async () => {
  const store = memoryStore(),
    abort = new globalThis.AbortController(),
    reports = [],
    clicked = [];
  let input;
  const doc = {
    body: { append() {} },
    createElement(tag) {
      const node = new globalThis.EventTarget();
      node.click = () => clicked.push({ tag, href: node.href, download: node.download });
      node.remove = () => {
        node.removed = true;
      };
      if (tag === 'input') {
        input = node;
      }
      return node;
    },
  };
  const api = createPersonalWorkspace({
    publicData,
    signal: abort.signal,
    store,
    doc,
    onChange() {},
    report: (message) => reports.push(message),
  });
  await api.ready;
  const request = api.execute('import', []);
  assert.equal(clicked[0].tag, 'input');
  await request;
  const data = emptyPersonal();
  data.topics.push({
    id: 'U-T',
    category: 'user-research',
    title: 'Research',
    views: [{ id: 'default', type: 'graph' }],
  });
  data.records.push({
    recordId: 'U-DOC',
    title: 'Imported',
    category: 'user-research',
    sourceUrl: 'https://example.org/doc',
  });
  const json = exportKnowledge(publicData, data);
  input.files = [{ size: json.length, text: async () => json }];
  input.dispatchEvent(new globalThis.Event('change'));
  for (let i = 0; i < 15; i++) {
    await Promise.resolve();
  }
  assert.equal(store.value.records[0].title, 'Imported');
  assert.ok(input.removed);
  assert.match(reports.at(-1), /imported/);
  await api.execute('export', []);
  const download = clicked.find((event) => event.tag === 'a');
  assert.equal(download.download, 'dl-data-knowledge.json');
  const snapshot = await (await globalThis.fetch(download.href)).json();
  assert.equal(snapshot.public.records[0].recordId, 'AF-000001');
  assert.equal(snapshot.personal.records[0].recordId, 'U-DOC');
  abort.abort();
});

test('a blocked open that succeeds after retry releases only the abandoned database', async () => {
  const { store, blocked, opens } = await retryBlockedOpen();
  let closed = 0;
  blocked.result = {
    close() {
      closed++;
    },
  };
  blocked.onsuccess();
  assert.equal(closed, 1);
  await store.read();
  assert.equal(opens(), 2);
  await store.close();
});

test('a late error from a blocked open cannot evict a retry', async () => {
  const { store, blocked, opens } = await retryBlockedOpen();
  blocked.onerror();
  await store.read();
  assert.equal(opens(), 2);
  await store.close();
});

test('a synchronous IndexedDB open error does not poison later reads', async () => {
  const indexed = indexedFixture();
  let opens = 0;
  const store = createPersonalStore({
    open() {
      if (++opens === 1) {
        throw new Error('temporarily unavailable');
      }
      return indexed.open();
    },
  });
  await assert.rejects(store.read(), /temporarily unavailable/);
  assert.equal(await store.read(), undefined);
  await store.close();
});

async function retryBlockedOpen() {
  const indexed = indexedFixture();
  const blocked = {};
  let opens = 0;
  const store = createPersonalStore({
    open() {
      opens++;
      return opens === 1 ? blocked : indexed.open();
    },
  });
  const first = store.read();
  blocked.onblocked();
  await assert.rejects(first, /blocked by another tab/);
  await store.read();
  return { store, blocked, opens: () => opens };
}

test('an old version change cannot discard the connection opened during close', async () => {
  const requests = [];
  const store = createPersonalStore({
    open() {
      const request = indexedFixture().open();
      requests.push(request);
      return request;
    },
  });
  await store.read();
  const closing = store.close();
  await store.read();
  await closing;
  assert.equal(requests.length, 2);
  requests[0].result.onversionchange();
  await store.read();
  assert.equal(requests.length, 2);
  requests[1].result.onversionchange();
  await store.read();
  assert.equal(requests.length, 3);
  await store.close();
});
