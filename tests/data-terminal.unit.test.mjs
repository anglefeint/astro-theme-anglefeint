import { demoDlData } from './fixtures/data-topics.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { URL } from 'node:url';
import {
  initialState,
  runCommand,
  relatedRecords,
  recordText,
  visibleRecords,
  validateDlDataRecords,
} from '../packages/theme/src/scripts/data-terminal/model.js';

const records = [
  {
    recordId: 'AF-000001',
    category: 'ai',
    title: 'Learning machines',
    author: 'Turing',
    summary: 'A question about intelligence',
    indexed: '2026-12-01',
    tags: ['learning'],
    related: ['AF-000003'],
    translations: { zh: { summary: '学习机器与智能' } },
  },
  {
    recordId: 'AF-000002',
    category: 'ai',
    title: 'Neural networks',
    author: 'Researcher',
    summary: 'Learning systems',
    indexed: '2026-12-09',
    tags: ['learning'],
    related: [],
  },
  {
    recordId: 'AF-000003',
    category: 'networks',
    title: 'Gopher menus',
    author: 'Minnesota',
    summary: 'Distributed documents',
    indexed: '2026-12-05',
    tags: ['networks'],
    related: [],
    downloadUrl: 'https://www.rfc-editor.org/rfc/rfc1436.txt',
  },
];
function command(state, input, random) {
  return runCommand(records, state, input, random);
}

test('record selection and directory filtering do not mutate inputs', () => {
  const initial = initialState(records);
  const selected = command(initial, 'open af-000003');
  assert.equal(selected.state.currentId, 'AF-000003');
  assert.equal(selected.state.category, 'networks');
  assert.equal(initial.currentId, 'AF-000001');
  const directory = { ...selected.state, category: 'ai' };
  assert.deepEqual(
    visibleRecords(records, directory).map((r) => r.recordId),
    ['AF-000001', 'AF-000002']
  );
  assert.equal(selected.state.category, 'networks');
});

test('DL Data exports searchable text and never matches a query independently', () => {
  const text = recordText(records[0]);
  for (const field of ['AF-000001', 'Turing', 'learning', '学习']) {
    assert.ok(text.includes(field));
  }
  const state = { mode: 'search', query: 'Turing' };
  assert.deepEqual(visibleRecords(records, state), []);
  assert.deepEqual(visibleRecords(records, { ...state, searchResults: [records[2], records[0]] }), [
    records[2],
    records[0],
  ]);
  assert.equal(command(initialState(records), 'search Turing').error, true);
});

test('random avoids the current item and handles one/zero records', () => {
  const state = initialState(records);
  assert.equal(command(state, 'random', () => 0).state.currentId, 'AF-000002');
  assert.equal(command(state, 'random', () => 0.999).state.currentId, 'AF-000003');
  assert.equal(runCommand(records.slice(0, 1), state, 'random').state.currentId, state.currentId);
  assert.equal(runCommand([], initialState([]), 'random').error, true);
  assert.equal(command(state, 'latest').error, true);
});

test('related records prioritize explicit curation, then actual shared tags, without arbitrary fillers', () => {
  assert.deepEqual(
    relatedRecords(records, records[0]).map((r) => r.recordId),
    ['AF-000003', 'AF-000002']
  );
  assert.deepEqual(relatedRecords(records, records[2]), []);
});

test('invalid commands, shell text and missing downloads cannot change state or execute code', () => {
  const state = initialState(records);
  for (const input of [
    'open AF-999999',
    'open',
    'search',
    'download',
    'rm -rf /',
    '$(whoami)',
    'x'.repeat(513),
  ]) {
    const response = command(state, input);
    assert.equal(response.error, true, input);
    assert.equal(response.state, state);
    assert.equal(response.download, undefined);
  }
  const download = command(state, 'download AF-000003');
  assert.equal(download.download, records[2].downloadUrl);
  assert.equal(download.state, state);
  assert.equal(command(state, 'clear').clear, true);
  assert.match(command(state, 'help').output, /open/);
});

test('DL Data validation rejects duplicate identities and broken/self relations', () => {
  assert.equal(validateDlDataRecords(records), records);
  assert.throws(() => validateDlDataRecords([records[0], records[0]]), /Duplicate/);
  assert.throws(
    () => validateDlDataRecords([{ ...records[0], related: ['AF-999999'] }]),
    /Invalid/
  );
  assert.throws(
    () => validateDlDataRecords([{ ...records[0], related: ['AF-000001'] }]),
    /Invalid/
  );
});

test('curated seed records have unique permanent IDs, real source links and consistent relations', async () => {
  const { records: demoRecords } = await demoDlData();
  assert.ok(demoRecords.length >= 16);
  validateDlDataRecords(demoRecords);
  for (const record of demoRecords) {
    assert.match(record.recordId, /^AF-\d{6}$/);
    assert.equal(new URL(record.sourceUrl).protocol, 'https:');
    assert.match(record.indexed, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(record.title.length);
    if (record.verified) {
      assert.ok(record.edition);
      assert.ok(record.verificationSources.length);
    }
    if (record.translations?.zh) {
      const { title, summary } = record.translations.zh;
      assert.ok(title?.trim() || summary?.trim());
      if (summary !== undefined) {
        assert.ok(summary.trim());
      }
    }
  }
});
