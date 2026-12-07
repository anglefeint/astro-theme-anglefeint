import test from 'node:test';
import assert from 'node:assert/strict';
import { createJiti } from 'jiti';
import { parse } from 'node-html-parser';

const { wrapArticleTables } = await createJiti(import.meta.url).import(
  '../packages/theme/src/utils/article-tables.ts'
);

test('article tables retain semantics, contents and attributes inside keyboard-scrollable containers', () => {
  const input = `<h2 id="settings">Settings</h2><table id="settings-table">
    <caption>Configuration</caption><thead><tr><th scope="col">Field</th><th colspan="2">Defaults</th></tr></thead>
    <tbody><tr><td><code>scriptFolders.copyTitle</code></td><td>复制标题 &amp; copy</td><td><a href="/guide/">Guide</a></td></tr></tbody>
    </table><p>After table</p><script>const sample = '<table>'; </script>`;
  const before = parse(input);
  const result = parse(wrapArticleTables(input));
  const wrapper = result.querySelector('.article-table-scroll');
  assert.equal(wrapper.getAttribute('tabindex'), '0');
  assert.equal(wrapper.getAttribute('style'), '--article-table-columns:3');
  assert.equal(wrapper.firstElementChild.outerHTML, before.querySelector('table').outerHTML);
  assert.equal(result.querySelector('script').text, before.querySelector('script').text);
  assert.equal(result.querySelector('h2').id, 'settings');
  assert.equal(result.querySelector('p').text, 'After table');
});

test('multiple tables are independent, nested tables and repeated rendering do not add wrappers', () => {
  const input =
    '<table><tr><td><table><tr><td>Nested</td><td>Cell</td></tr></table></td></tr></table><table><tr><td>Other</td><td>Column</td></tr></table>';
  const once = wrapArticleTables(input);
  const root = parse(once);
  assert.equal(root.querySelectorAll('table').length, 3);
  const wrappers = root.querySelectorAll('.article-table-scroll');
  assert.equal(wrappers.length, 2);
  assert.equal(wrappers[0].getAttribute('style'), '--article-table-columns:1');
  assert.equal(wrappers[1].getAttribute('style'), '--article-table-columns:2');
  assert.equal(wrapArticleTables(once), once);
});

test('articles without tables are passed through without reserialization', () => {
  const html = '<p data-example="a &amp; b">No table.  Exact whitespace.</p>';
  assert.equal(wrapArticleTables(html), html);
});
