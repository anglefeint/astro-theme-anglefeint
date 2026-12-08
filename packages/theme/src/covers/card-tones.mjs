import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { coverFiles } from './prepare.mjs';

// CSS filter order and sRGB matrices, applied once to prepared raster covers.
// Keep separate from the ungraded article/Fragment assets and their edge maps.
export const CARD_TONES = Object.freeze({
  normal: [1, 1, 1, 0, 0],
  hover: [1.05, 1.02, 1.03, 0, 0],
});
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const clamp = (value) => Math.max(0, Math.min(255, value));
const encoding = Object.freeze({ quality: 85, effort: 4 });

export function cardTonePixels(data, tone) {
  const [saturation, contrast, brightness, sepia, degrees] = CARD_TONES[tone];
  const angle = (degrees * Math.PI) / 180,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const hue = [
    [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928],
    [0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283],
    [0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072],
  ];
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const luminance = data[i] * 0.213 + data[i + 1] * 0.715 + data[i + 2] * 0.072;
    const channel = (v) =>
      clamp(
        clamp(
          (luminance + saturation * (v - luminance)) * contrast + 255 * (0.5 - contrast * 0.5)
        ) * brightness
      );
    const r = channel(data[i]),
      g = channel(data[i + 1]),
      b = channel(data[i + 2]);
    const sr = clamp(r * (1 - 0.607 * sepia) + g * 0.769 * sepia + b * 0.189 * sepia);
    const sg = clamp(r * 0.349 * sepia + g * (1 - 0.314 * sepia) + b * 0.168 * sepia);
    const sb = clamp(r * 0.272 * sepia + g * 0.534 * sepia + b * (1 - 0.869 * sepia));
    for (let j = 0; j < 3; j++)
      out[i + j] = Math.round(clamp(hue[j][0] * sr + hue[j][1] * sg + hue[j][2] * sb));
    out[i + 3] = data[i + 3];
  }
  return out;
}

/** Disposable, content-addressed build cache; never rewrites originals/manifests. */
export async function prepareCardTones(state) {
  const directory = path.join(state.root, '.astro/anglefeint-card-tones');
  await mkdir(directory, { recursive: true });
  const actual = await realpath(directory),
    relative = path.relative(state.root, actual);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative))
    throw new Error('[covers] Card tone cache escapes project.');
  const read = async (file) => {
    const resolved = await realpath(path.join(actual, file)),
      rel = path.relative(actual, resolved);
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel))
      throw new Error('[covers] Card tone file escapes cache.');
    return readFile(resolved);
  };
  const write = async (file, bytes) => {
    const target = path.join(actual, file),
      temporary = target + '.tmp-' + randomUUID();
    await writeFile(temporary, bytes, { flag: 'wx' });
    await rename(temporary, target);
  };
  let previous = {};
  try {
    previous = JSON.parse(await read('manifest.json'));
  } catch {
    /* disposable cache */
  }
  const recipe = digest(JSON.stringify({ version: 1, tones: CARD_TONES, encoding })).slice(0, 12);
  const records = {},
    files = [],
    posts = new Set(Object.values(state.posts));
  const used = new Set(
    [...posts].flatMap((key) => state.manifest.sources[key]?.variants.map((v) => v.file) ?? [])
  );
  for (const variant of coverFiles(state).filter((v) => used.has(v.file))) {
    const bytes = await readFile(path.join(state.generated, variant.file));
    if (digest(bytes) !== variant.sha256)
      throw new Error('[covers] Cover changed before card tone preparation.');
    // Overlapping translucent images would change background coverage on hover.
    if ((await sharp(bytes).metadata()).hasAlpha) continue;
    const pair = {};
    let pixels;
    for (const tone of Object.keys(CARD_TONES)) {
      const file = `${path.basename(variant.file, '.webp')}.card-${recipe}-${tone}.webp`;
      let record = previous[variant.file]?.[tone],
        valid = record?.file === file && record?.input === variant.sha256;
      if (valid)
        try {
          valid = digest(await read(file)) === record.sha256;
        } catch {
          valid = false;
        }
      if (!valid) {
        // Default cards retain prepared original bytes without another encode or grade.
        let output = bytes;
        if (tone !== 'normal') {
          if (!pixels) {
            pixels = await sharp(bytes)
              .toColourspace('srgb')
              .ensureAlpha()
              .raw()
              .toBuffer({ resolveWithObject: true });
          }
          output = await sharp(cardTonePixels(pixels.data, tone), { raw: pixels.info })
            .webp(encoding)
            .toBuffer();
        }
        await write(file, output);
        record = {
          file,
          input: variant.sha256,
          sha256: digest(output),
          width: variant.width,
          height: variant.height,
        };
      }
      pair[tone] = record;
      files.push({ ...record, directory: actual });
    }
    records[variant.file] = pair;
  }
  if (JSON.stringify(previous) !== JSON.stringify(records))
    await write('manifest.json', JSON.stringify(records));
  state.cardTones = records;
  state.cardFiles = files;
  return state;
}
