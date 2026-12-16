import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyPersonal,
  validatePersonal,
  exportKnowledge,
  importKnowledge,
} from '../packages/theme/src/scripts/data-terminal/personal/data.js';
import { createPersonalWorkspace } from '../packages/theme/src/scripts/data-terminal/personal/workspace.js';

const publicData = emptyPersonal();

test('a validated near-limit backup remains importable even if indentation exceeds the budget', () => {
  const source = { ...publicData, padding: '中'.repeat(665000) };
  const personal = emptyPersonal();
  for (let i = 0; i < 60; i++) {
    personal.entities.push({ id: 'U-' + i, kind: 'concept', label: 'test' });
  }
  const validated = validatePersonal(personal, source);
  const json = exportKnowledge(source, validated);
  assert.deepEqual(importKnowledge(json, emptyPersonal(), source), validated);
});

test('failed local reads cannot report an empty backup as successful', async (t) => {
  const api = workspace(t, async () => {
    throw new Error('denied');
  });
  await api.ready;
  const result = await api.execute('export', []);
  assert.match(result.lines[0], /unavailable/);
  assert.match((await api.execute('local', [])).lines[0], /unavailable/);
});

test('closing a workspace cancels an export waiting on the initial read', async (t) => {
  const pending = Promise.withResolvers();
  const abort = new globalThis.AbortController();
  const api = workspace(t, () => pending.promise, abort);
  const result = api.execute('export', []);
  abort.abort();
  pending.resolve();
  assert.doesNotMatch((await result).lines.join(' '), /exported/);
});

function workspace(t, read, abort = new globalThis.AbortController()) {
  t.after(() => abort.abort());
  return createPersonalWorkspace({
    publicData,
    signal: abort.signal,
    store: { read, async write() {}, async close() {} },
    onChange() {},
    doc: {
      createElement() {
        assert.fail('Unexpected download');
      },
    },
  });
}

test('local counts include an edit submitted before the read', async (t) => {
  const api = workspace(t, async () => undefined);
  const saved = api.execute('topic', ['research', 'Research', 'graph']);
  const list = api.execute('local', []);
  assert.match((await saved).lines.join(' '), /saved locally/);
  assert.match((await list).lines.join(' '), /Research/);
});
