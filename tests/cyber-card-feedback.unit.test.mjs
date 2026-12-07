import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import postcss from 'postcss';

test('card feedback animates transform/opacity with motion reduction gated only by user preference', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/effects/cyber-card-feedback/card-feedback.css', import.meta.url),
    'utf8'
  );
  const ast = postcss.parse(css);
  ast.walkAtRules('media', (rule) => assert.equal(rule.params, '(prefers-reduced-motion: reduce)'));
  ast.walkAtRules('keyframes', (rule) =>
    rule.walkDecls((decl) => assert.equal(decl.prop, 'opacity'))
  );
  const carrier = ast.nodes.find((node) => node.selector === '.cyber-cover-scan');
  assert(carrier.nodes.some((d) => d.prop === 'transform' && d.value === 'translateY(-100%)'));
  assert(
    carrier.nodes.some((d) => d.prop === 'transition' && d.value === 'transform 0.65s linear')
  );
  const hover = ast.nodes.find(
    (node) => node.selector === '.blog-entry:is(:hover, :focus-within) .cyber-cover-scan'
  );
  assert(hover.nodes.some((d) => d.prop === 'transform' && d.value === 'translateY(20px)'));
});
