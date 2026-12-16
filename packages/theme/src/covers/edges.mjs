import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { articleVariants } from './prepare.mjs';
import { digest, openCache } from './cache.mjs';
// Static Sobel work belongs to build preparation, not every visitor's Canvas.
export function edgePixels(data, width, height) {
  const result = new Uint8ClampedArray(data.length);
  function lum(x, y) {
    const i = (y * width + x) * 4;
    return data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
  }
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const a = lum(x - 1, y - 1),
        b = lum(x, y - 1),
        c = lum(x + 1, y - 1);
      const d = lum(x - 1, y),
        f = lum(x + 1, y);
      const g = lum(x - 1, y + 1),
        h = lum(x, y + 1),
        i = lum(x + 1, y + 1);
      const gx = -a - 2 * d - g + c + 2 * f + i;
      const gy = -a - 2 * b - c + g + 2 * h + i;
      const mag = Math.min(255, Math.hypot(gx, gy)),
        at = (y * width + x) * 4;
      result[at] = Math.min(255, mag * 0.4);
      result[at + 1] = Math.min(255, mag * 0.85);
      result[at + 2] = mag;
      result[at + 3] = mag > 20 ? Math.min(255, mag * 1.5) : 0;
    }
  }
  return result;
}

export async function prepareCoverEdges(state) {
  const cache = await openCache(state.root, 'anglefeint-cover-edges', 'Edge');
  const records = {};
  for (const variant of articleVariants(state)) {
    const filename = `${path.basename(variant.file, '.webp')}.edge-v1.webp`;

    let record = cache.previous[variant.file];
    if (!(await cache.valid(record, filename, variant.sha256))) {
      const bytes = await readFile(path.join(state.generated, variant.file));
      if (digest(bytes) !== variant.sha256) {
        throw new Error('[covers] Cover changed before edge preparation.');
      }
      const { data, info } = await sharp(bytes)
        .resize({ width: Math.max(2, Math.round(variant.width / 2)) })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const output = await sharp(edgePixels(data, info.width, info.height), {
        raw: { width: info.width, height: info.height, channels: 4 },
      })
        .webp({ lossless: true })
        .toBuffer();
      await cache.write(filename, output);
      record = {
        file: filename,
        input: variant.sha256,
        sha256: digest(output),
        width: info.width,
        height: info.height,
      };
    }
    records[variant.file] = record;
  }

  await cache.save(records);
  state.edgeFiles = Object.values(records).map((record) => ({
    ...record,
    directory: cache.directory,
  }));
  state.edges = records;
  return state;
}
