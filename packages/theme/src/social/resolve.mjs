import { checkShareImage, inspectPublicImage } from './inspect.mjs';
export { imageType } from './inspect.mjs';
import { entryImageBytes, readLocalImage, prepareCustomImage } from './custom.mjs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { WIDTH, HEIGHT, socialPath } from './model.mjs';

export async function resolveSocialImage({
  override,
  enabled,
  data,
  fallback,
  publicDir,
  custom,
  filePath = '',
  base = '/',
}) {
  if (override && typeof override !== 'string') {
    if (custom && filePath) {
      const bytes = await entryImageBytes(custom.root, filePath);
      if (bytes) {
        return prepareCustomImage(bytes, custom.cacheDir, base);
      }
    }
    checkShareImage(override);
    return override;
  }
  if (override) {
    return resolveOverride(override, { publicDir, custom, data, base });
  }

  if (!enabled || !data) {
    return fallback;
  }
  return {
    src: socialPath(data, base),
    width: WIDTH,
    height: HEIGHT,
    format: data.kind === 'fragment' ? 'jpeg' : 'png',
  };
}

function resolveOverride(override, { publicDir, custom, data, base }) {
  if (override.startsWith('https://')) {
    return { src: override };
  }
  if (!override.startsWith('/') || override.startsWith('//')) {
    throw new Error('[ogImage] Use a public-root path or HTTPS URL.');
  }
  let relative;
  try {
    relative = decodeURIComponent(override.split(/[?#]/)[0]).slice(1);
  } catch {
    throw new Error(`[ogImage] Invalid path: ${override}`);
  }
  const root = path.resolve(publicDir);
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep)) {
    throw new Error(`[ogImage] Path escapes public directory: ${override}`);
  }
  // Site-level images can be referenced by every page. The virtual module
  // scopes this map to one static build. Development always re-reads the file.
  const cache = custom?.publicCards;
  if (cache?.has(file)) {
    return cache.get(file);
  }
  const card = resolvePublicImage({ file, root, data, override, relative, custom, base });
  cache?.set(file, card);
  return card;
}

async function resolvePublicImage({ file, root, data, override, relative, custom, base }) {
  let bytes;
  try {
    bytes = await readLocalImage(root, file);
  } catch {
    throw new Error(`[ogImage] Image not found for "${data.title}": ${override}`);
  }
  if (custom) {
    try {
      return await prepareCustomImage(bytes, custom.cacheDir, base);
    } catch (error) {
      if (error.code) {
        throw error;
      }
      console.warn('[ogImage] Cannot generate JPEG for ' + override + '. Keeping the original.');
    }
  }
  const revision = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  const encoded = relative.split(/[\\/]/).map(encodeURIComponent).join('/');
  return inspectPublicImage(`${base.replace(/\/$/, '')}/${encoded}?v=${revision}`, bytes);
}
