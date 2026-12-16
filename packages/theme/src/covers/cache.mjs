import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

// Disposable caches for card tones and edge maps only. Persistent covers use their own manifest.
export async function openCache(root, name, label) {
  const directory = path.join(root, '.astro', name);
  await mkdir(directory, { recursive: true });
  const actual = await realpath(directory);
  assertInside(root, actual, `[covers] ${label} cache escapes project.`);
  async function read(file) {
    const resolved = await realpath(path.join(actual, file));
    assertInside(actual, resolved, `[covers] ${label} file escapes cache.`);
    return readFile(resolved);
  }
  async function write(file, bytes) {
    const target = path.join(actual, file),
      temporary = target + '.tmp-' + randomUUID();
    await writeFile(temporary, bytes, { flag: 'wx' });
    await rename(temporary, target);
  }
  let previous = {};
  try {
    previous = JSON.parse(await read('manifest.json'));
  } catch {
    /* disposable cache */
  }

  async function valid(record, file, input) {
    if (record?.file !== file || record.input !== input) {
      return false;
    }
    try {
      return digest(await read(file)) === record.sha256;
    } catch {
      return false;
    }
  }
  async function save(records) {
    if (JSON.stringify(previous) !== JSON.stringify(records)) {
      await write('manifest.json', JSON.stringify(records));
    }
  }
  return { directory: actual, previous, valid, write, save };
}

function assertInside(parent, file, message) {
  const relative = path.relative(parent, file);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error(message);
  }
}
