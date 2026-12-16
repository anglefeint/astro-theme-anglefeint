import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath, URL } from 'node:url';
import sharp from 'sharp';

function asset(suffix) {
  return fileURLToPath(
    new URL('../packages/theme/src/assets/theme/avatars/matrix-typist' + suffix, import.meta.url)
  );
}
function pixels(image) {
  return image.ensureAlpha().raw().toBuffer();
}

test('hover keeps all 16 full-resolution poses, including the alpha channel', async () => {
  const sprite = sharp(asset('-hover-strip.webp'));
  const { width, height } = await sprite.metadata();
  assert.deepEqual([width, height], [128, 16 * 128]);
  assert.ok((await pixels(sprite)).equals(await pixels(sharp(asset('-hover-strip.png')))));
});

test('both idle sizes retain every frame, loop and original delay without softening edges', async () => {
  const source = sharp(asset('.gif'), { animated: true });
  const original = await source.metadata();
  for (const [suffix, width] of [
    ['.webp', 128],
    ['-1x.webp', 64],
  ]) {
    const image = sharp(asset(suffix), { animated: true });
    const meta = await image.metadata();
    assert.deepEqual([meta.width, meta.pageHeight, meta.pages], [width, width, 65]);
    assert.deepEqual(meta.delay, original.delay);
    assert.equal(meta.loop, original.loop);
    const output = await pixels(image);
    const reference = await pixels(
      width === 128 ? source.clone() : source.clone().resize({ width, kernel: 'nearest' })
    );
    assertFramePixels(output, reference, width === 128 ? 2 : 0);
  }
});

test('idle strips reconstruct the published animation at both densities with the same timing', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/styles/matrix-typist-idle.css', import.meta.url),
    'utf8'
  );
  assert.match(css, /prefers-reduced-motion: no-preference/);
  assert.match(css, /8660ms steps\(1, end\) infinite/);
  const steps = new Map();
  for (const [, selectors, y] of css.matchAll(
    /([\d.,%\s]+)\{\s*transform: translateY\((-?\d+)px\)/g
  )) {
    for (const key of selectors.split(',')) {
      steps.set(Math.round((parseFloat(key) * 8660) / 100), -Number(y) / 64);
    }
  }
  assert.equal(steps.size, 66);
  assert.equal(steps.get(8660), steps.get(0));
  for (const [suffix, strip, size] of [
    ['-1x.webp', '-idle-1x.webp', 64],
    ['.webp', '-idle-2x.webp', 128],
  ]) {
    const idle = sharp(asset(suffix), { animated: true });
    const { delay } = await idle.metadata();
    const original = await pixels(idle);
    const atlas = sharp(asset(strip));
    const { width, height } = await atlas.metadata();
    assert.equal(width, size);
    assert.equal(height, 30 * size);
    const frames = await pixels(atlas);
    const bytes = size * size * 4;
    let time = 0;
    for (const [index, ms] of delay.entries()) {
      const start = steps.get(time) * bytes;
      assert.ok(
        frames
          .subarray(start, start + bytes)
          .equals(original.subarray(index * bytes, (index + 1) * bytes)),
        strip + ' frame ' + index
      );
      time += ms;
    }
    assert.equal(time, 8660);
  }
});

function assertFramePixels(output, reference, tolerance) {
  assert.equal(output.length, reference.length);
  for (let i = 0; i < output.length; i += 4) {
    if (output[i + 3] !== reference[i + 3]) {
      assert.fail('Alpha changed at pixel ' + i / 4);
    }
    if (!reference[i + 3]) {
      continue;
    }
    for (let j = i; j < i + 3; j++) {
      if (Math.abs(output[j] - reference[j]) > tolerance) {
        assert.fail('Color changed beyond tolerance at pixel ' + i / 4);
      }
    }
  }
}
