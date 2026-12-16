import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestDocs } from '../scripts/doc-suggestions.mjs';

test('a shared head change accumulates SEO, layout and package evidence in order', () => {
  const file = 'packages/theme/src/components/BaseHead.astro';
  const result = suggestDocs([file], { docs: [], metadataErrors: [] });
  assert.deepEqual(result.fileReasons[file], [
    'routing or seo surface changed',
    'layout or shared component changed',
    'theme package source changed',
  ]);
  assert.deepEqual(result.inferredScopes, ['architecture', 'package', 'routing', 'seo']);
});

test('direct hits take priority and propagation follows known documents once in breadth-first order', () => {
  const docs = [
    {
      file: 'a.md',
      metadata: { doc_scope: ['workflow'], sync_targets: ['b.md', 'missing.md', 'e.md'] },
    },
    { file: 'b.md', metadata: { sync_targets: ['a.md', 'd.md'] } },
    { file: 'c.md', metadata: { depends_on: ['a.md'] } },
    { file: 'd.md', metadata: { depends_on: ['missing.md'] } },
    { file: 'e.md', metadata: { doc_scope: ['workflow'], update_triggers: ['command-change'] } },
  ];
  const result = suggestDocs(['a.md', 'package.json'], { docs, metadataErrors: [] });
  assert.deepEqual(result.directHits, [
    { file: 'a.md', reason: 'changed doc file' },
    { file: 'e.md', reason: 'doc_scope + update_triggers match inferred changes' },
  ]);
  assert.deepEqual(result.propagatedHits, [
    { file: 'b.md', reason: 'propagated from a.md' },
    { file: 'c.md', reason: 'propagated from a.md' },
    { file: 'd.md', reason: 'propagated from b.md' },
  ]);
  assert.deepEqual(
    result.skipped.map((item) => item.file),
    ['b.md', 'c.md', 'd.md']
  );
});
