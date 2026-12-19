import { createHash, randomUUID } from 'node:crypto';
import { readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import semver from 'semver';
import { statFile } from '../package-manager/detect.mjs';
import history from './cover-history.json' with { type: 'json' };

const directory = ['src', 'assets', 'blog', 'default-covers'];

export async function planCovers(root, target, catalog = history) {
  const changes = [];
  for (const [name, entry] of Object.entries(catalog)) {
    if (semver.lt(target, entry.since)) {
      continue;
    }
    const original = await localCover(root, name);
    if (!original || !entry.previous.includes(digest(original))) {
      continue;
    }
    const replacement = await readFile(
      new URL('../assets/blog/default-covers/' + name, import.meta.url)
    );
    if (digest(replacement) !== entry.current) {
      throw new Error('Unexpected bundled cover: ' + name);
    }
    changes.push({ name, original, replacement });
  }
  return changes;
}

export async function backupCovers(backup, changes) {
  const covers = {};
  for (const { name, original, replacement } of changes) {
    await writeFile(path.join(backup, name), original, { flag: 'wx', mode: 0o600 });
    covers[name] = { before: digest(original), after: digest(replacement) };
  }
  return covers;
}

export async function applyCovers(root, changes, log) {
  for (const { name, original, replacement } of changes) {
    const changed = await replaceMatching(root, name, digest(original), replacement);
    log((changed ? 'Updated default cover: ' : 'Skipped changed cover: ') + name);
  }
}

export async function restoreCovers(root, state, catalog = history) {
  for (const [name, record] of Object.entries(state.covers ?? {})) {
    const entry = Object.hasOwn(catalog, name) && catalog[name];
    if (
      !entry ||
      !entry.previous.includes(record.before) ||
      ![entry.current, ...entry.previous].includes(record.after)
    ) {
      throw new Error('Invalid cover backup record: ' + name);
    }
    const backup = path.join(state.backup, name);
    if (!(await statFile(backup))?.isFile()) {
      throw new Error('Missing cover backup: ' + name);
    }
    const data = await readFile(backup);
    if (digest(data) !== record.before) {
      throw new Error('Cover backup checksum mismatch: ' + name);
    }
    await replaceMatching(root, name, record.after, data);
  }
}

export async function coverFingerprint(root, state) {
  const hashes = [];
  for (const name of Object.keys(state.covers ?? {})) {
    if (!Object.hasOwn(history, name)) {
      throw new Error('Unknown cover backup: ' + name);
    }
    const data = await localCover(root, name);
    hashes.push(data ? digest(data) : null);
  }
  return [state.covers, hashes];
}

async function localCover(root, name) {
  let dir = root;
  for (const part of directory) {
    dir = path.join(dir, part);
    if (!(await statFile(dir))?.isDirectory()) {
      return null;
    }
  }
  const file = path.join(dir, name);
  const stat = await statFile(file);
  if (!stat?.isFile() || stat.nlink !== 1) {
    return null;
  }
  return readFile(file);
}

async function replaceMatching(root, name, expected, data) {
  const current = await localCover(root, name);
  if (!current || digest(current) !== expected) {
    return false;
  }
  const file = path.join(root, ...directory, name);
  const temp = file + '.' + randomUUID() + '.tmp';
  const stat = await statFile(file);
  await writeFile(temp, data, { flag: 'wx', mode: stat.mode & 0o777 });
  try {
    // Installation or recovery can take minutes. Respect edits made since the preview.
    const latest = await localCover(root, name);
    if (!latest || digest(latest) !== expected) {
      return false;
    }
    await rename(temp, file);
    return true;
  } finally {
    if (await statFile(temp)) {
      await unlink(temp);
    }
  }
}

function digest(data) {
  return createHash('sha256').update(data).digest('hex');
}
