import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, realpath, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { coverFiles } from './prepare.mjs';

// Static Sobel work belongs to build preparation, not every visitor's Canvas.
export function edgePixels(data, width, height) {
  const result = new Uint8ClampedArray(data.length);
  const lum = (x, y) => {
    const i = (y * width + x) * 4;
    return data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
  };
  for (let y = 1; y < height - 1; y++)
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
  return result;
}
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
export async function prepareCoverEdges(state) {
  const directory = path.join(state.root, '.astro/anglefeint-cover-edges');
  await mkdir(directory, { recursive: true });
  const actual = await realpath(directory),
    relative = path.relative(state.root, actual);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative))
    throw new Error('[covers] Edge cache escapes project.');
  const readCache = async (file) => {
    const resolved = await realpath(file);
    const relative = path.relative(actual, resolved);
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative))
      throw new Error('[covers] Edge file escapes cache.');
    return readFile(resolved);
  };
  const writeCache = async (file, bytes) => {
    const temporary = file + '.tmp-' + randomUUID();
    await writeFile(temporary, bytes, { flag: 'wx' });
    await rename(temporary, file);
  };
  let previous = {};
  try {
    previous = JSON.parse(await readCache(path.join(actual, 'manifest.json')));
  } catch {
    /* rebuild disposable cache */
  }
  const records = {};
  const postKeys = new Set(Object.values(state.posts));
  const used = new Set(
    [...postKeys].flatMap((key) => state.manifest.sources[key]?.variants?.map((v) => v.file) ?? [])
  );
  for (const variant of coverFiles(state).filter((v) => used.has(v.file))) {
    const filename = `${path.basename(variant.file, '.webp')}.edge-v1.webp`;
    const target = path.join(actual, filename);
    let record = previous[variant.file];
    let valid = record?.file === filename && record?.input === variant.sha256;
    if (valid) {
      try {
        valid = digest(await readCache(target)) === record.sha256;
      } catch {
        valid = false;
      }
    }
    if (!valid) {
      const bytes = await readFile(path.join(state.generated, variant.file));
      if (digest(bytes) !== variant.sha256)
        throw new Error('[covers] Cover changed before edge preparation.');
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
      await writeCache(target, output);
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
  if (JSON.stringify(previous) !== JSON.stringify(records))
    await writeCache(path.join(actual, 'manifest.json'), JSON.stringify(records));
  state.edgeFiles = Object.values(records).map((record) => ({ ...record, directory: actual }));
  state.edges = records;
  return state;
}
