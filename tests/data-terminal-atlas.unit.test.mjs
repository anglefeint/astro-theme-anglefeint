import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  atlasContext,
  validateAtlas,
} from '../packages/theme/src/scripts/data-terminal/atlas/model.js';
const records = [
  { recordId: 'A', category: 'ai', published: '1950', related: ['B'], tags: [] },
  { recordId: 'B', category: 'ai', published: '1955-08-31', related: [], tags: ['learning'] },
  { recordId: 'C', category: 'ai', published: '1986-10', related: [], tags: ['learning'] },
  { recordId: 'D', category: 'crypto', related: [], tags: [] },
];
const topics = [
  {
    id: 'ai',
    category: 'ai',
    views: [
      { id: 'history', type: 'timeline' },
      { id: 'network', type: 'graph' },
    ],
  },
];
test('declarative topics choose their own default view and preserve manual view selection', () => {
  validateAtlas(topics, records);
  const state = { currentId: 'B', category: 'ai', mode: 'browse' };
  const context = atlasContext(records, topics, state);
  assert.equal(context.view.type, 'timeline');
  assert.deepEqual(
    context.timeline.map((r) => r.published),
    ['1950', '1955-08-31', '1986-10']
  );
  assert.equal(context.current.recordId, 'B');
  assert.equal(
    atlasContext(records, topics, { ...state, atlasView: 'network' }).view.type,
    'graph'
  );
  assert.equal(
    atlasContext(records, topics, { ...state, atlasView: 'unknown' }).view.type,
    'timeline'
  );
});
test('graphs represent actual pairwise relationships rather than connecting every node to a centre', () => {
  const context = atlasContext(records, topics, { currentId: 'A', category: 'ai', mode: 'browse' });
  assert.deepEqual(context.edges, [{ from: 'A', to: 'B', curated: true, tags: [] }]);
  assert.deepEqual(
    context.nodes.map((r) => r.recordId),
    ['A', 'B', 'C']
  );
  const crypto = atlasContext(records, topics, {
    currentId: 'A',
    category: 'crypto',
    mode: 'browse',
  });
  assert.equal(crypto.current.recordId, 'D');
  assert.deepEqual(
    crypto.timeline.map((record) => record.recordId),
    ['D']
  );
  assert.deepEqual(crypto.edges, []);
  assert.equal(crypto.views.length, 1);
});
test('invalid topic identities, missing categories and unknown renderers fail validation', () => {
  assert.throws(() => validateAtlas([...topics, ...topics], records), /Duplicate/);
  assert.throws(
    () => validateAtlas([{ ...topics[0], category: 'missing' }], records),
    /no records/
  );
  assert.throws(
    () => validateAtlas([{ ...topics[0], views: [{ id: 'fake', type: 'custom' }] }], records),
    /Invalid/
  );
  assert.throws(
    () =>
      validateAtlas([{ ...topics[0], views: [...topics[0].views, topics[0].views[0]] }], records),
    /Invalid/
  );
});

test('lineage declarations cover the topic once without adding or duplicating nodes', () => {
  const topic = {
    ...topics[0],
    recordIds: ['A', 'B', 'C'],
    views: [
      {
        id: 'lineage',
        type: 'graph',
        layout: 'lineage',
        stages: [
          { title: 'Entry', recordIds: ['A'] },
          { title: 'Learning', recordIds: ['B', 'C'] },
        ],
      },
    ],
  };
  validateAtlas([topic], records);
  function malformed(stages) {
    return [{ ...topic, views: [{ ...topic.views[0], stages }] }];
  }
  assert.throws(
    () =>
      validateAtlas(malformed([{ title: 'Duplicate', recordIds: ['A', 'B', 'B', 'C'] }]), records),
    /each topic record once/
  );
  assert.throws(
    () => validateAtlas(malformed([{ title: 'Missing', recordIds: ['A', 'B'] }]), records),
    /each topic record once/
  );
  assert.throws(
    () => validateAtlas(malformed([{ title: 'Extra', recordIds: ['A', 'B', 'C', 'D'] }]), records),
    /each topic record once/
  );
});

test('collection chapters partition records without empty, missing or duplicated sources', () => {
  const collection = {
    id: 'test',
    category: 'ai',
    recordIds: ['A', 'B', 'C'],
    sections: [
      { id: 'first', recordIds: ['A'] },
      { id: 'second', recordIds: ['B', 'C'] },
    ],
    views: [{ id: 'structure', type: 'tree' }],
  };
  assert.equal(validateAtlas([collection], records)[0], collection);
  assert.throws(
    () =>
      validateAtlas(
        [{ ...collection, sections: [...collection.sections, { id: 'empty', recordIds: [] }] }],
        records
      ),
    /partition/
  );
  assert.throws(
    () =>
      validateAtlas(
        [
          {
            ...collection,
            sections: [...collection.sections, { id: 'duplicate', recordIds: ['A'] }],
          },
        ],
        records
      ),
    /partition/
  );
  assert.throws(
    () =>
      validateAtlas([{ ...collection, sections: [{ id: 'first', recordIds: ['A'] }] }], records),
    /partition/
  );
});
