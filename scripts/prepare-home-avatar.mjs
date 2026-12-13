// Offline only. Derive every variant from the original, never from a previous encode.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const asset = (suffix) =>
  fileURLToPath(
    new URL('../packages/theme/src/assets/theme/avatars/matrix-typist' + suffix, import.meta.url)
  );
const gif = sharp(asset('.gif'), { animated: true });
const { width, pageHeight, pages, delay, loop } = await gif.metadata();
const pixels = await gif.ensureAlpha().raw().toBuffer();
// Keep edges, alpha and fine colour detail. Rounding in RGB bounds the error to
// two levels per channel and avoids the chroma subsampling of lossy WebP.
for (let i = 0; i < pixels.length; i++) {
  if (i % 4 !== 3) pixels[i] = Math.round(pixels[i] / 5) * 5;
}
const lossless = { lossless: true, effort: 6 };
await sharp(pixels, { raw: { width, height: pageHeight * pages, pageHeight, channels: 4 } })
  .webp({ ...lossless, delay, loop })
  .toFile(asset('.webp'));
// The 1x image uses the same pixel-art sampling as the 64px CSS box.
await gif.resize({ width: 64, kernel: 'nearest' }).webp(lossless).toFile(asset('-1x.webp'));
const strip = fileURLToPath(
  new URL(
    '../design/avatars/anglefeint-matrix-hover-v1/hover-turn-smile-strip-128.png',
    import.meta.url
  )
);
await sharp(strip).webp(lossless).toFile(asset('-hover-strip.webp'));
