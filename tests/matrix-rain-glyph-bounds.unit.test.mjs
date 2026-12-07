import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGlyphBounds,
  glyphIntersectsViewport,
} from '../packages/theme/src/effects/matrix-rain/glyph-bounds.js';

test('glyph metrics include every character and reuse bounds until font invalidation', () => {
  let calls = 0;
  const bounds = createGlyphBounds('ABA');
  const ctx = {
    measureText(char) {
      calls++;
      return {
        actualBoundingBoxLeft: char === 'A' ? 3 : 1,
        actualBoundingBoxRight: 12,
        actualBoundingBoxAscent: 20,
        actualBoundingBoxDescent: char === 'B' ? 5 : 2,
      };
    },
  };
  assert.deepEqual(bounds.measure(ctx, '22px fixture'), { left: 3, right: 12, top: 20, bottom: 5 });
  bounds.measure(ctx, '22px fixture');
  assert.equal(calls, 2);
  bounds.clear();
  bounds.measure(ctx, '22px fixture');
  assert.equal(calls, 4);
});

test('clipping retains edge ink, antialias padding and offscreen glowing heads', () => {
  const bounds = { left: 2, right: 20, top: 22, bottom: 4 };
  for (const dpr of [1, 1.5, 2]) {
    assert(glyphIntersectsViewport(bounds, 100, 100, 100, 100, 0, dpr));
    assert(glyphIntersectsViewport(bounds, 100, 120, 100, 100, 0, dpr));
    assert(!glyphIntersectsViewport(bounds, 100, 200, 100, 100, 0, dpr));
    assert(!glyphIntersectsViewport(bounds, -100, 50, 100, 100, 0, dpr));
    assert(glyphIntersectsViewport(bounds, 100, -10, 100, 100, 12, dpr));
    assert(glyphIntersectsViewport(null, -1000, -1000, 100, 100, 0, dpr));
  }
  assert(!glyphIntersectsViewport(bounds, 50, -20, 100, 100, 0, 1));
  assert(glyphIntersectsViewport(bounds, 50, -20, 100, 100, 8, 1));
});

test('missing or incomplete metrics retain native drawing', () => {
  const bounds = createGlyphBounds('A');
  assert.equal(bounds.measure({}, 'fixture'), null);
  assert.equal(bounds.measure({ measureText: () => ({}) }, 'fixture'), null);
});

test('measurement selects the supplied font and restores caller state on success or failure', () => {
  const bounds = createGlyphBounds('AB');
  const ctx = {
    font: '10px caller',
    measureText() {
      assert.equal(this.font, '22px fixture');
      return {
        actualBoundingBoxLeft: 1,
        actualBoundingBoxRight: 22,
        actualBoundingBoxAscent: 20,
        actualBoundingBoxDescent: 4,
      };
    },
  };
  assert.equal(bounds.measure(ctx, '22px fixture').right, 22);
  assert.equal(ctx.font, '10px caller');
  ctx.measureText = () => {
    throw new Error('must use the cached font metrics');
  };
  bounds.measure(ctx, '22px fixture');
  assert.equal(ctx.font, '10px caller');
  bounds.clear();
  assert.throws(() => bounds.measure(ctx, '22px fixture'));
  assert.equal(ctx.font, '10px caller');
  ctx.measureText = () => ({});
  assert.equal(bounds.measure(ctx, '22px fixture'), null);
  assert.equal(ctx.font, '10px caller');
});
