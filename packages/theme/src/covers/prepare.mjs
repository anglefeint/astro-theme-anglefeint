import { digest } from './cache.mjs';
import { mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { inside, collectCoverSources } from './sources.mjs';
export { collectCoverSources };
export const COVER_RECIPE = Object.freeze({
  version: 1,
  widths: [400, 640, 800, 960, 1200],
  format: 'webp',
  quality: 80,
  effort: 4,
  autoOrient: true,
  crop: false,
});
export const COVER_DIRECTORY = 'assets/blog/covers';

/** check=true never writes or encodes images. Generated files are project-owned content. */
export async function prepareCovers({
  root = process.cwd(),
  srcDir = path.join(root, 'src'),
  publicDir = path.join(root, 'public'),
  base = '/',
  check = false,
  fragmentsEnabled = true,
} = {}) {
  const inventory = await collectCoverSources({ root, srcDir, publicDir, base, fragmentsEnabled });
  root = inventory.root;
  srcDir = inventory.srcDir;
  const directory = path.join(srcDir, COVER_DIRECTORY),
    generated = path.join(directory, 'generated');
  await assertOutputRoot(root, directory, false);
  await assertOutputRoot(root, generated, false);
  const manifestFile = path.join(directory, 'manifest.json');
  const old = await readJSON(manifestFile),
    recipeHash = digest(JSON.stringify(COVER_RECIPE));
  const { records, encoded, reused } = await prepareInventory(inventory.sources, old, {
    root,
    generated,
    recipeHash,
    check,
  });
  const manifest = { schema: 1, recipe: COVER_RECIPE, recipeHash, sources: records };
  if (!check && inventory.sources.size && JSON.stringify(old) !== JSON.stringify(manifest)) {
    await assertOutputRoot(root, directory, true);
    await writeOwned(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
  }
  return {
    root,
    srcDir,
    publicDir,
    base,
    generated,
    manifest,
    posts: inventory.posts,
    fragments: inventory.fragments,
    encoded,
    reused,
  };
}

export function coverData(state, base = '/') {
  const sources = {};
  for (const [key, record] of Object.entries(state.manifest.sources)) {
    sources[key] = {
      width: record.width,
      height: record.height,
      variants: record.variants.map(({ file, width, height }) => ({
        ...(state.cardTones?.[file]
          ? {
              cardSrc: `${base.replace(/\/$/, '')}/_blog-covers/${state.cardTones[file].normal.file}`,
              cardHoverSrc: `${base.replace(/\/$/, '')}/_blog-covers/${state.cardTones[file].hover.file}`,
            }
          : {}),
        ...(state.edges?.[file]
          ? { edgeSrc: `${base.replace(/\/$/, '')}/_blog-covers/${state.edges[file].file}` }
          : {}),
        src: `${base.replace(/\/$/, '')}/_blog-covers/${file}`,
        width,
        height,
      })),
    };
  }
  return { root: state.root, base, posts: state.posts, fragments: state.fragments ?? {}, sources };
}

export function coverFiles(state) {
  const used = new Set([
    ...Object.values(state.posts),
    ...Object.values(state.fragments ?? {}).flatMap(Object.values),
  ]);
  return [
    ...new Map(
      [...used]
        .flatMap((key) => state.manifest.sources[key]?.variants ?? [])
        .map((variant) => [variant.file, variant])
    ).values(),
  ];
}

export function articleVariants(state) {
  const posts = new Set(Object.values(state.posts));
  const used = new Set(
    [...posts].flatMap((key) => state.manifest.sources[key]?.variants?.map((v) => v.file) ?? [])
  );
  return coverFiles(state).filter((variant) => used.has(variant.file));
}

async function prepareInventory(sources, old, options) {
  const records = {},
    failures = [];
  let encoded = 0,
    reused = 0;

  const { recipeHash } = options;
  const cached = old?.schema === 1 && old.recipeHash === recipeHash ? old.sources : undefined;
  for (const [key, file] of sources) {
    const result = await prepareSource(key, await readFile(file), cached?.[key], options);
    if (!result) {
      failures.push(key);
      continue;
    }
    records[key] = result.record;
    encoded += result.encoded;
    reused += result.reused;
  }
  if (failures.length) {
    throw new Error(
      `[covers] Missing, stale or modified image derivatives (${failures.length}):\n${failures.slice(0, 12).join('\n')}\nRun npx @anglefeint/astro-theme prepare-covers locally, or run normal dev/build/doctor to prepare them. Commit originals and src/assets/blog/covers/ to reuse prepared assets across checkouts.`
    );
  }
  return { records, encoded, reused };
}

async function prepareSource(key, bytes, previous, options) {
  const { check, generated, recipeHash } = options;
  const sourceHash = digest(bytes);
  let record = previous;
  if (!matchesSource(record, sourceHash)) {
    if (check) {
      return null;
    }
    record = await describeSource(key, bytes, sourceHash);
  }
  const expected = record.passthrough ? [] : widthsFor(record.width),
    variants = [];

  let reused = 0;
  let encoded = 0;
  for (const width of expected) {
    const filename = variantName(key, sourceHash, recipeHash, width);
    const variant = record.variants.find((item) => item.width === width && item.file === filename);
    if (await validVariant(variant, generated)) {
      variants.push(variant);
      reused++;
    } else if (!check) {
      variants.push(await encodeVariant(bytes, filename, width, options));
      encoded++;
    }
  }
  if (
    check &&
    (expected.length !== variants.length || expected.length !== record.variants.length)
  ) {
    return null;
  }
  return { record: { ...record, variants }, encoded, reused };
}

function matchesSource(record, sourceHash) {
  return (
    record?.sourceHash === sourceHash &&
    Number.isInteger(record.width) &&
    record.width > 0 &&
    Number.isInteger(record.height) &&
    record.height > 0 &&
    Array.isArray(record.variants)
  );
}

async function describeSource(key, bytes, sourceHash) {
  const metadata = await sharp(bytes, { animated: true }).metadata();
  const rotated = [5, 6, 7, 8].includes(metadata.orientation);
  const width = rotated ? metadata.height : metadata.width,
    height = rotated ? metadata.width : (metadata.pageHeight ?? metadata.height);
  if (!width || !height) {
    throw new Error(`[covers] Cannot read dimensions: ${key}`);
  }
  return {
    sourceHash,
    width,
    height,
    passthrough: metadata.format === 'svg' || (metadata.pages ?? 1) > 1,
    variants: [],
  };
}

async function validVariant(variant, generated) {
  if (
    !variant ||
    !Number.isInteger(variant.height) ||
    variant.height < 1 ||
    !/^[a-f0-9]{64}$/.test(variant.sha256)
  ) {
    return false;
  }
  try {
    const actual = await realpath(path.join(generated, variant.file));
    return inside(generated, actual) && digest(await readFile(actual)) === variant.sha256;
  } catch {
    return false;
  }
}

async function encodeVariant(bytes, filename, width, { root, generated }) {
  await assertOutputRoot(root, generated, true);
  const output = await sharp(bytes)
    .autoOrient()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: COVER_RECIPE.quality, effort: COVER_RECIPE.effort })
    .toBuffer({ resolveWithObject: true });

  await writeOwned(path.join(generated, filename), output.data);
  return {
    file: filename,
    width: output.info.width,
    height: output.info.height,
    sha256: digest(output.data),
  };
}

function widthsFor(width) {
  return [
    ...new Set([...COVER_RECIPE.widths.filter((size) => size <= width), Math.min(width, 1200)]),
  ].sort((a, b) => a - b);
}

async function readJSON(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw new Error(`[covers] Invalid manifest: ${file}`, { cause: error });
  }
}

async function assertOutputRoot(root, directory, create) {
  if (!inside(root, directory)) {
    throw new Error('[covers] Generated cover directory must stay inside the project.');
  }
  let parent = directory;
  for (;;) {
    try {
      const actual = await realpath(parent);
      if (actual !== root && !inside(root, actual)) {
        throw new Error('[covers] Generated cover path escapes the project.');
      }
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
      parent = path.dirname(parent);
    }
  }
  if (create) {
    await mkdir(directory, { recursive: true });
  }
}

function variantName(key, sourceHash, recipeHash, width) {
  const slug =
    path
      .basename(key, path.extname(key))
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'cover';
  return `${slug}-${digest(key).slice(0, 8)}-${sourceHash.slice(0, 12)}-${recipeHash.slice(0, 8)}-${width}w.webp`;
}

async function writeOwned(file, bytes) {
  try {
    if ((await realpath(file)) !== file) {
      throw new Error(`[covers] Refusing linked output: ${file}`);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, bytes, { flag: 'wx' });
  await rename(temporary, file);
}
