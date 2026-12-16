import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import postcss from 'postcss';
import { parse } from 'node-html-parser';

test('Fragments menu skin selectors never match the ordinary article surface or links', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/styles/share-menu-fragments.css', import.meta.url),
    'utf8'
  );
  const dom = parse(
    '<div id="article" class="link-share-menu"><a id="article-link"><svg id="article-icon"></svg><span id="article-label">Share</span></a></div><div class="link-share-menu" data-skin="fragments"><a><svg></svg><span>Share</span></a></div>'
  );
  let matchedFragmentRules = 0;
  postcss.parse(css).walkRules((rule) => {
    const selector = rule.selectors
      .map((value) =>
        value.replace(/:is\([^)]*\)/g, '').replace(/::[\w-]+|:(?:hover|focus-visible)/g, '')
      )
      .join(',');
    const matches = dom.querySelectorAll(selector);
    for (const node of matches) {
      assert.ok(!node.id.startsWith('article'), selector);
    }
    if (matches.length) {
      matchedFragmentRules++;
    }
  });
  assert.ok(matchedFragmentRules > 0, 'the skin must actually match Fragment menu markup');
});

test('Fragments hover decorations retain their generated, positioned, initially hidden base', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/styles/share-menu-fragments.css', import.meta.url),
    'utf8'
  );
  const ast = postcss.parse(css);
  for (const pseudo of ['before', 'after']) {
    const selector = `.link-share-menu[data-skin='fragments'] > a::${pseudo}`;
    const declarations = new Map();
    ast.walkRules((rule) => {
      if (rule.parent.type !== 'root' || !rule.selectors.includes(selector)) {
        return;
      }
      rule.walkDecls((decl) => declarations.set(decl.prop, decl.value));
    });
    assert.equal(declarations.get('content'), "''", `${pseudo} must generate a box`);
    assert.equal(declarations.get('position'), 'absolute');
    assert.equal(declarations.get('pointer-events'), 'none');
    assert.equal(declarations.get('opacity'), '0', 'idle rows have no permanent effect layer');
  }
});
