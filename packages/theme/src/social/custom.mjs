import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, realpath, rename, stat, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { WIDTH, HEIGHT } from './model.mjs';
import { frontmatter } from '../utils/frontmatter.mjs';

// Include the recipe in the address so changing the encoder won't reuse old cards.
const recipe = 'custom-v1-1200x630-contain-blur-q85';
const pending = new Map();

export async function renderCustomImage(input) {
  const original = sharp(input).autoOrient();
  const { data, info } = await original
    .clone()
    .resize(WIDTH, HEIGHT, { fit: 'inside' })
    .toColourspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const raw = { width: info.width, height: info.height, channels: info.channels };
  const matte = '#151922';
  let canvas;
  if (info.width === WIDTH && info.height === HEIGHT) {
    canvas = sharp(data, { raw }).flatten({ background: matte });
  } else {
    // Only the backdrop is cropped. Preserve the entire foreground, including captions.
    const backdrop = await original
      .resize(WIDTH, HEIGHT, { fit: 'cover' })
      .flatten({ background: matte })
      .blur(28)
      .modulate({ brightness: 0.65 })
      .png()
      .toBuffer();
    canvas = sharp(backdrop)
      .composite([{ input: data, raw, gravity: 'centre' }])
      .removeAlpha();
  }
  for (const quality of [85, 80, 74, 65, 50, 35]) {
    const jpeg = await canvas.clone().jpeg({ quality, mozjpeg: true }).toBuffer();
    if (jpeg.length <= 500_000 || quality === 35) {
      return jpeg;
    }
  }
}

async function writeCard(file, input) {
  const existing = await stat(file).catch((error) => {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  });
  if (existing?.size) {
    return;
  }
  const jpeg = await renderCustomImage(input);
  if (jpeg.length > 500_000) {
    console.warn('[ogImage] Optimized JPEG exceeds 500 KB: ' + path.basename(file));
  }
  await mkdir(path.dirname(file), { recursive: true });
  const temp = file + '.' + randomUUID();
  try {
    await writeFile(temp, jpeg);
    await rename(temp, file);
  } finally {
    await rm(temp, { force: true });
  }
}

export async function prepareCustomImage(input, cacheDir, base) {
  const key = createHash('sha256').update(recipe).update(input).digest('hex').slice(0, 24);
  const file = path.join(cacheDir, key + '.jpg');
  if (!pending.has(file)) {
    pending.set(
      file,
      writeCard(file, input).finally(() => pending.delete(file))
    );
  }
  await pending.get(file);
  return {
    src: base.replace(/\/$/, '') + '/_social/custom/' + key + '.jpg',
    width: WIDTH,
    height: HEIGHT,
    format: 'jpeg',
    key,
  };
}

export async function readLocalImage(root, file) {
  const [parent, actual] = await Promise.all([realpath(root), realpath(file)]);
  const relative = path.relative(parent, actual);
  if (
    !relative ||
    relative === '..' ||
    relative.startsWith('..' + path.sep) ||
    path.isAbsolute(relative)
  ) {
    throw new Error('[ogImage] Image must stay inside ' + root);
  }
  return readFile(actual);
}

// Astro resolves relative image imports to browser URLs. Read the original path
// from the same entry instead of guessing a path under the build output.
export async function entryImageBytes(root, filePath) {
  const file = path.resolve(root, filePath);
  const { ogImage } = frontmatter((await readLocalImage(root, file)).toString('utf8'), file);
  if (typeof ogImage !== 'string' || !ogImage || /^(?:\/|[a-z][a-z\d+.-]*:)/i.test(ogImage)) {
    return;
  }
  return readLocalImage(root, path.resolve(path.dirname(file), ogImage));
}
