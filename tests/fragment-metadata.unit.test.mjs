import test from 'node:test';
import assert from 'node:assert/strict';
import { fragmentMetadata } from '../packages/theme/src/utils/fragment-html.ts';

test('fragment metadata uses readable body text, Unicode-safe limits and empty-content fallbacks', () => {
  assert.deepEqual(
    fragmentMetadata(
      '<p>Hello <b>world</b> &amp; friends</p><script>secret</script>',
      undefined,
      'Fragments'
    ),
    { title: 'Hello world & friends', description: 'Hello world & friends' }
  );
  assert.equal(
    fragmentMetadata('<p>Body</p>', ' Explicit title ', 'Fragments').title,
    'Explicit title'
  );
  assert.deepEqual(fragmentMetadata('', undefined, 'Fragments'), {
    title: 'Fragments',
    description: 'Fragments',
  });
  const long = fragmentMetadata(`<p>${'🌟'.repeat(200)}</p>`, undefined, 'Fragments');
  assert.equal(Array.from(long.title).length, 64);
  assert.equal(Array.from(long.description).length, 160);
  assert(!long.title.includes('�'));
});
