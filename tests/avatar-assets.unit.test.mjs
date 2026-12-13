import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath, URL } from 'node:url';
import sharp from 'sharp';

const asset = (suffix) =>
  fileURLToPath(
    new URL('../packages/theme/src/assets/theme/avatars/matrix-typist' + suffix, import.meta.url)
  );
const pixels = (image) => image.ensureAlpha().raw().toBuffer();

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
    assert.equal(output.length, reference.length);
    for (let i = 0; i < output.length; i += 4) {
      if (output[i + 3] !== reference[i + 3]) assert.fail('Alpha changed at pixel ' + i / 4);
      if (!reference[i + 3]) continue;
      for (let j = i; j < i + 3; j++) {
        if (Math.abs(output[j] - reference[j]) > (width === 128 ? 2 : 0))
          assert.fail('Color changed beyond tolerance at pixel ' + i / 4);
      }
    }
  }
});
