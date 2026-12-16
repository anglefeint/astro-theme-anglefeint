import { mkdir, readFile, readdir, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';

const ownedAgentFile =
  /^(?:\.well-known\/ard\.json|_agents\/(?:webmcp-[a-f0-9]{16}\.js|[a-zA-Z0-9-]+-[a-f0-9]{16}\.json))$/;

export async function readManifest(dir, manifestPath) {
  let previous = [];
  if (manifestPath) {
    try {
      const saved = JSON.parse(await readFile(manifestPath, 'utf8'));
      if (saved.dir === path.resolve(dir)) {
        previous = saved.files;
      }
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }
  if (
    !Array.isArray(previous) ||
    previous.some(
      (rel) =>
        typeof rel !== 'string' ||
        (!ownedAgentFile.test(rel) && !/(?:\.md|(?:^|\/)llms(?:-full)?\.txt)$/.test(rel))
    )
  ) {
    throw new Error('Invalid machine-readable output manifest.');
  }
  for (const rel of previous) {
    outputPath(dir, rel);
  }

  return new Set(previous);
}

export async function* readPages(dir) {
  for (const file of await htmlFiles(dir)) {
    const filename = outputPath(dir, file);
    const html = await readFile(filename, 'utf8');

    yield { file, filename, html };
  }
}

export async function writeExports(dir, outputs, previous) {
  // Refuse to overwrite user-authored files; only our prior manifest grants ownership.
  for (const relative of outputs.keys()) {
    const filename = outputPath(dir, relative);
    if (previous.has(relative)) {
      continue;
    }
    try {
      await access(filename);
    } catch (error) {
      if (error.code === 'ENOENT') {
        continue;
      }
      throw error;
    }
    throw new Error(`Machine-readable output conflicts with an existing file: ${relative}`);
  }
  for (const [relative, text] of outputs) {
    const filename = outputPath(dir, relative);
    await mkdir(path.dirname(filename), { recursive: true });
    // Keep Markdown fences and index headings at the start of UTF-8 exports.
    await writeFile(filename, text, 'utf8');
  }
}

export async function removeObsolete(dir, previous, outputs) {
  for (const relative of previous) {
    if (!outputs.has(relative)) {
      await rm(outputPath(dir, relative), { force: true });
    }
  }
}

export async function saveManifest(dir, manifestPath, outputs) {
  if (manifestPath) {
    await mkdir(path.dirname(manifestPath), { recursive: true });
    await writeFile(
      manifestPath,
      JSON.stringify({ dir: path.resolve(dir), files: [...outputs.keys()] }),
      'utf8'
    );
  }
}
async function htmlFiles(dir, prefix = '') {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await htmlFiles(path.join(dir, entry.name), rel)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(rel);
    }
  }
  return files.sort();
}

function outputPath(dir, relative) {
  if (
    typeof relative !== 'string' ||
    relative.includes('\\') ||
    relative.split('/').includes('..') ||
    path.isAbsolute(relative)
  ) {
    throw new Error('Unsafe machine-readable output path.');
  }
  const resolved = path.resolve(dir, relative);
  if (!path.relative(dir, resolved) || path.relative(dir, resolved).startsWith('..')) {
    throw new Error('Machine-readable output must stay inside the build directory.');
  }
  return resolved;
}
