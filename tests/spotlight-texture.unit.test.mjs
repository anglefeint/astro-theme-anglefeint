import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import sharp from 'sharp';
import {
  parseSpotlightGradient,
  sampleSpotlight,
  rasterizeSpotlight,
} from '../scripts/lib/spotlight-texture.mjs';
import {
  spotlightBeamGeometry,
  spotlightBeamStyle,
} from '../packages/theme/src/effects/cyber-spotlight/beam-geometry.js';

const css = await readFile(
  new URL('../packages/theme/src/effects/cyber-spotlight/spotlight.css', import.meta.url),
  'utf8'
);
const stops = parseSpotlightGradient(css);
test('texture recipe preserves the authored core, premultiplied fade and transparent exterior', () => {
  assert.deepEqual(sampleSpotlight(stops, 89.5), [206, 234, 255, 0.92]);
  assert.deepEqual(sampleSpotlight(stops, 80), [0, 0, 0, 0]);
  assert.deepEqual(sampleSpotlight(stops, 100), [0, 0, 0, 0]);
  sampleSpotlight(stops, 82.5).forEach((value, i) =>
    assert.ok(Math.abs(value - [120, 192, 255, 0.09][i]) < 1e-10)
  );
  assert.throws(() => parseSpotlightGradient(css.replace('81.5deg', '81deg')), /recipe changed/);
});
test('baked light alpha retains finite geometry without a second runtime clip', () => {
  for (const side of ['left', 'right']) {
    const raster = rasterizeSpotlight(spotlightBeamGeometry(side), stops, 256);
    const alpha = raster.data.filter((_, i) => i % 4 === 3);
    assert.equal(alpha[0], 0);
    assert.equal(alpha[255], 0);
    assert.ok(alpha.some((a) => a > 220));
    assert.ok(alpha.some((a) => a > 0 && a < 100));
    assert.match(spotlightBeamStyle(side), /clip-path:polygon/);
    assert.doesNotMatch(spotlightBeamStyle(side, { clip: false }), /clip-path/);
  }
});
test('both density variants ship as transparent lossless PNGs with the original beam aspect', async () => {
  for (const side of ['left', 'right']) {
    for (const width of [2048, 4096]) {
      const asset = new URL(
        `../packages/theme/src/assets/theme/spotlight/beam-${side}-${width}.png`,
        import.meta.url
      );
      const metadata = await sharp(await readFile(asset)).metadata();
      const g = spotlightBeamGeometry(side);
      assert.equal(metadata.width, width);
      assert.equal(metadata.height, Math.round((width * g.height) / g.width));
      assert.equal(metadata.hasAlpha, true);
      assert.equal(metadata.format, 'png');
    }
  }
});
