import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import postcss from 'postcss';

test('Blog and Tag share one list-row style with visible corners and non-blocking touch/focus feedback', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/styles/blog-list-rows.css', import.meta.url),
    'utf8'
  );
  const ast = postcss.parse(css);
  assert(!css.includes('.tag-results'), 'shared rows must not branch on page identity');
  let keyframes = 0;
  ast.walkAtRules('keyframes', () => keyframes++);
  assert.equal(keyframes, 0, 'row feedback adds no persistent animation');
  const rules = [];
  ast.walkRules((rule) => rules.push(rule));
  const corners = rules.filter(
    (rule) =>
      rule.selector.includes('.blog-entry::before') || rule.selector.includes('.blog-entry::after')
  );
  assert(corners.some((rule) => rule.nodes.some((d) => d.prop === 'content' && d.value === "''")));
  assert(
    corners.some((rule) =>
      rule.nodes.some((d) => d.prop === 'background' && d.value.includes('#7feaff'))
    )
  );
  assert(
    corners.some((rule) =>
      rule.nodes.some((d) => d.prop === 'background' && d.value.includes('#ec8bce'))
    )
  );
  const active = rules.find(
    (rule) =>
      rule.selector.includes(':hover, :focus-within, :active') &&
      rule.selector.endsWith('.archive-row-surface')
  );
  assert(active.nodes.some((d) => d.prop === 'opacity' && d.value === '1'));
  const surface = rules.find(
    (rule) =>
      rule.selector.includes("[data-view='list']") &&
      rule.selector.endsWith('.archive-row-surface') &&
      !rule.selector.includes(':is(')
  );
  assert(surface.nodes.some((d) => d.prop === 'pointer-events' && d.value === 'none'));
  assert(surface.nodes.some((d) => d.prop === 'z-index' && d.value === '-1'));
  const tagCss = await readFile(
    new URL('../packages/theme/src/styles/tag-results.css', import.meta.url),
    'utf8'
  );
  postcss
    .parse(tagCss)
    .walkRules((rule) =>
      assert.doesNotMatch(
        rule.selector,
        /blog-entry|archive-row-surface|archive-copy|archive-tags|archive-arrow|archive-index/,
        'Tag page must not override shared row presentation'
      )
    );
});
