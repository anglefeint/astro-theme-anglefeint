import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import postcss from 'postcss';

const read = (path) =>
  fs.readFileSync(new globalThis.URL(`../packages/theme/src/${path}`, import.meta.url), 'utf8');
const rules = (root) => {
  const result = [];
  root.walkRules((rule) => result.push(rule));
  return result;
};
const value = (rule, property) => rule.nodes.find((node) => node.prop === property)?.value;
const frames = (root, name) => {
  let found;
  root.walkAtRules('keyframes', (rule) => {
    if (rule.params === name) found = rule;
  });
  assert.ok(found);
  return found;
};

test('title sweep transform preserves beam width, period and original track-space positions', () => {
  const root = postcss.parse(read('styles/about/panel.css'));
  const beam = rules(root).find((rule) => rule.selector === '.hacker-title-bar::after');
  assert.equal(value(beam, 'animation'), 'hacker-bar-sweep 3.8s linear infinite');
  const left = parseFloat(value(beam, 'left')) / 100;
  const width = parseFloat(value(beam, 'width')) / 100;
  assert.equal(left, -0.35);
  assert.equal(width, 0.35);
  const end = frames(root, 'hacker-bar-sweep').nodes.find((node) => node.selector === 'to');
  assert.equal(value(end, 'left'), undefined);
  const [, numerator, denominator] = value(end, 'transform').match(
    /100%\s*\*\s*(\d+)\s*\/\s*(\d+)/
  );
  for (const track of [1, 320, 768.5, 1440])
    for (const progress of [0, 0.1, 0.5, 0.75, 1]) {
      const previous = track * (-0.35 + 1.35 * progress);
      const current =
        track * left + ((track * width * Number(numerator)) / Number(denominator)) * progress;
      assert.ok(Math.abs(previous - current) < 1e-9);
    }
});
