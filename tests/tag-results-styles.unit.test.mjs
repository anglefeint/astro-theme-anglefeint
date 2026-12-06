import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import postcss from 'postcss';

test('every tag-results style requires its own page root, including responsive overrides', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/styles/tag-results.css', import.meta.url),
    'utf8'
  );
  let rules = 0;
  postcss.parse(css).walkRules((rule) => {
    for (const selector of rule.selectors) {
      assert.match(selector, /^body\.cyber-page\s/);
      assert.match(selector, /\.tag-results(?:\s|\)|$)/, `unscoped tag style: ${selector}`);
      rules++;
    }
  });
  assert.ok(rules > 0);
});
