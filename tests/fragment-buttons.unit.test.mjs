import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import postcss from 'postcss';
import { parse } from 'node-html-parser';

test('Fragment content-button rules cannot style shared copy/share or pagination buttons', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/styles/fragments-feed.css', import.meta.url),
    'utf8'
  );
  const doc = parse(`<body class="starcraft-page"><main><section class="fragments-feed">
    <article class="fragment-card"><span class="link-actions"><button id="copy" class="link-action"></button><button id="share" class="link-action"></button></span>
    <div class="fragment-body"><button id="content"></button></div><button data-fragment-comments></button></article>
    <div class="pagination"><button id="jump" class="pagination-jump-btn"></button></div>
  </section></main></body>`);
  const owners = new Map(['copy', 'share', 'content', 'jump'].map((id) => [id, []]));
  postcss.parse(css).walkRules((rule) => {
    const selector = rule.selectors
      .filter((value) => !value.includes('::'))
      .map((value) => value.replaceAll(':focus-visible', '').replaceAll(':hover', ''))
      .join(',');
    if (!selector) {
      return;
    }
    for (const node of doc.querySelectorAll(selector)) {
      const id = node.getAttribute('id');
      if (owners.has(id)) {
        owners.get(id).push(rule.selector);
      }
    }
  });
  assert.deepEqual(owners.get('copy'), []);
  assert.deepEqual(owners.get('share'), []);
  assert.deepEqual(owners.get('jump'), []);
  assert.ok(owners.get('content').length > 0, 'author content buttons retain their local styling');
});
