import { readdir, readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { frontmatter } from '../utils/frontmatter.mjs';
import { fragmentImageReferences, fragmentImagePath } from './fragment-sources.mjs';

const imagePattern = /\.(?:png|jpe?g|webp|avif|gif|svg|tiff?)$/i;

export async function collectCoverSources({
  root,
  srcDir,
  publicDir = path.join(root, 'public'),
  base = '/',
  fragmentsEnabled = true,
}) {
  const directories = await resolveDirectories(root, srcDir);
  root = directories.root;
  srcDir = directories.srcDir;
  const sources = new Map();
  await collectLibrary(root, srcDir, sources);
  const posts = await collectPosts(root, srcDir, sources);
  const fragments = fragmentsEnabled
    ? await collectFragments({ root, srcDir, publicDir, base }, sources)
    : {};
  return {
    root,
    srcDir,
    sources: new Map([...sources].sort(([a], [b]) => a.localeCompare(b))),
    posts,
    fragments,
  };
}

export function inside(parent, file) {
  const rel = path.relative(parent, file);
  return Boolean(rel) && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}

function slash(value) {
  return value.replaceAll('\\', '/');
}

async function resolveDirectories(root, srcDir) {
  const requestedRoot = path.resolve(root),
    requestedSrc = path.resolve(srcDir);
  root = await realpath(requestedRoot);
  srcDir = path.resolve(root, path.relative(requestedRoot, requestedSrc));
  try {
    srcDir = await realpath(srcDir);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
  if (!inside(root, srcDir)) {
    throw new Error('[covers] srcDir must stay inside the project.');
  }

  return { root, srcDir };
}

async function collectLibrary(root, srcDir, sources) {
  for (const directory of ['assets/blog/default-covers', 'assets/blog/covers/originals']) {
    for (const file of await filesIn(path.join(srcDir, directory))) {
      if (!imagePattern.test(file)) {
        continue;
      }
      const actual = await localSource(root, file);
      sources.set(slash(path.relative(root, actual)), actual);
    }
  }
}

async function collectPosts(root, srcDir, sources) {
  const posts = {};
  for (const file of await filesIn(path.join(srcDir, 'content/blog'))) {
    if (!/\.mdx?$/i.test(file)) {
      continue;
    }
    const hero = frontmatter(await readFile(file, 'utf8'), file).heroImage;
    if (hero === undefined) {
      continue;
    }
    if (typeof hero !== 'string' || !hero.trim() || /^[a-z][a-z\d+.-]*:/i.test(hero)) {
      throw new Error(`[covers] heroImage must reference a local file: ${file}`);
    }
    const actual = await localSource(root, path.resolve(path.dirname(file), hero));
    if (!imagePattern.test(actual)) {
      throw new Error(`[covers] Unsupported cover format: ${actual}`);
    }
    const key = slash(path.relative(root, actual));
    sources.set(key, actual);
    posts[slash(path.relative(root, file))] = key;
  }

  return posts;
}

async function collectFragments({ root, srcDir, publicDir, base }, sources) {
  const fragments = {};
  for (const file of await filesIn(path.join(srcDir, 'content/fragments'))) {
    if (!/\.md$/i.test(file)) {
      continue;
    }
    const images = {};
    for (const src of fragmentImageReferences(await readFile(file, 'utf8')).references) {
      const resolved = fragmentImagePath({ root, publicDir, file, src, base });
      if (!resolved || !imagePattern.test(resolved)) {
        continue;
      }
      const actual = await localSource(root, resolved);
      const key = slash(path.relative(root, actual));
      sources.set(key, actual);
      images[src] = key;
    }
    if (Object.keys(images).length) {
      fragments[slash(path.relative(root, file))] = images;
    }
  }

  return fragments;
}

async function filesIn(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
  const result = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.')) {
      continue;
    }
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      result.push(...(await filesIn(file)));
    } else if (entry.isFile()) {
      result.push(file);
    }
  }
  return result;
}

async function localSource(root, file) {
  const actual = await realpath(file);
  if (!inside(root, actual)) {
    throw new Error(`[covers] Source must stay inside the project: ${file}`);
  }
  return actual;
}
