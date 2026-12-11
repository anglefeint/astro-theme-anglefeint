import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginateText } from '../packages/theme/src/scripts/data-terminal/text-pages.js';
test('reading segments preserve the complete text, including long unbroken passages', () => {
  const text = 'First paragraph.\n\n' + 'word '.repeat(100) + 'x'.repeat(100) + '\nFinal text.';
  const pages = paginateText(text, 50);
  assert.equal(pages.join(''), text);
  assert.ok(pages.every((page) => page.length > 0 && page.length <= 50));
  assert.ok(pages.length > 1);
  assert.deepEqual(paginateText(''), ['']);
  assert.throws(() => paginateText('text', 0));
});
