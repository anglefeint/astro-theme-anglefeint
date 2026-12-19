import { backupCovers, restoreCovers, coverFingerprint } from './covers.mjs';
import { isDeepStrictEqual } from 'node:util';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile, link, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { statFile } from '../package-manager/detect.mjs';
import { packageManager } from '../package-manager/index.mjs';
import { installed, UPGRADER } from './compatibility.mjs';

export async function guard(root, doctor = false) {
  const state = await pending(root);
  if (state && !(doctor && process.env.ANGLEFEINT_UPGRADE_ID === state.id)) {
    throw new Error(
      'Active or interrupted upgrade. Backup: ' +
        state.backup +
        '. After the installer stops, preview recovery with npx @anglefeint/astro-theme@latest upgrade --recover'
    );
  }
}

export async function snapshot(root, manager, versions, changes = []) {
  const id = randomUUID(),
    backup = backupPath(root, id);
  for (const dir of [path.dirname(statePath(root)), path.dirname(backup), backup]) {
    if (!(await statFile(dir))) {
      await mkdir(dir, { mode: 0o700 });
    }
    await directory(dir);
  }
  const files = {};
  for (const name of ['package.json', manager.lockfile]) {
    const data = await bytes(path.join(root, name));
    if (!data) {
      throw new Error('Missing dependency file: ' + name);
    }
    await writeFile(path.join(backup, name), data, { flag: 'wx', mode: 0o600 });
    files[name] = digest(data);
  }
  const record = {
    id,
    pid: process.pid,
    manager: manager.name,
    version: manager.version,
    lock: manager.lockfile,
    upgrader: UPGRADER,
    ...versions,
    covers: await backupCovers(backup, changes),
    files,
  };
  const file = path.join(backup, 'snapshot.json');
  await writeFile(file, JSON.stringify(record, null, 2), { flag: 'wx', mode: 0o600 });
  // A complete record becomes visible in one operation. Never replace another writer.
  await link(file, statePath(root));
  return { ...record, backup };
}

export async function finish(root, state) {
  if ((await pending(root))?.id !== state.id) {
    throw new Error('Upgrade state changed. Inspect backups.');
  }
  await unlink(statePath(root));
}

export async function rollback(root, state, manager) {
  const saved = await checkedFiles(root, state, manager);
  for (const [name, data] of saved) {
    await replace(path.join(root, name), data);
  }
  await restoreCovers(root, state);
  await manager.restore();
  for (const [name, data] of saved) {
    const file = path.join(root, name);
    const restored = await readFile(file);
    if (data.equals(restored)) {
      continue;
    }
    // Some installers normalize JSON whitespace even in frozen mode.
    if (name === 'package.json' && isDeepStrictEqual(JSON.parse(restored), JSON.parse(data))) {
      await replace(file, data);
    } else {
      throw new Error('Restored file changed: ' + name);
    }
  }
  if ((await installed(root)) !== state.from || (await installed(root, 'astro')) !== state.astro) {
    throw new Error('Restored dependency versions do not match the backup.');
  }
  await finish(root, state);
}

export async function recover(root, confirmation, log) {
  const state = await pending(root);
  if (!state) {
    throw new Error('No interrupted upgrade to recover.');
  }
  try {
    process.kill(state.pid, 0);
    throw new Error('Upgrade process is still running.');
  } catch (error) {
    if (error.code !== 'ESRCH') {
      throw error;
    }
  }
  const pkg = JSON.parse(await bytes(path.join(state.backup, 'package.json')));
  const manager = await packageManager(root, pkg, { expectedLock: state.lock });
  const saved = await checkedFiles(root, state, manager);

  const token = await recoveryToken(root, state, saved);
  if (confirmation === true) {
    const names = Object.keys(state.covers ?? {});
    if (names.length) {
      log('Restore only unchanged replacements: ' + names.join(', '));
    }
    log(
      'Backup: ' +
        state.backup +
        '\nThis replaces package.json and ' +
        manager.lockfile +
        ' including any later edits, then reinstalls ' +
        state.from +
        '. Stop outstanding installers and save recent edits first. Confirm with:\nnpx @anglefeint/astro-theme@latest upgrade --recover ' +
        token
    );
    return;
  }
  if (token !== confirmation) {
    throw new Error('Files or snapshot changed. Preview recovery again.');
  }

  const claim = await claimRecovery(state.backup);
  try {
    if ((await pending(root))?.id !== state.id) {
      throw new Error('Snapshot changed. Preview recovery again.');
    }
    await rollback(root, state, manager);
  } finally {
    await unlink(claim);
  }
  log(
    'Previous dependency files and versions restored. Rerun ' +
      manager.name +
      ' run doctor before deployment.'
  );
}

async function recoveryToken(root, state, saved) {
  const hashes = [state.id, state.files, await coverFingerprint(root, state)];
  for (const name of saved.keys()) {
    const data = await bytes(path.join(root, name));
    hashes.push(data ? digest(data) : 'missing');
  }
  return digest(JSON.stringify(hashes)).slice(0, 16);
}

async function claimRecovery(backup) {
  const claim = path.join(backup, 'recovery.lock');
  try {
    await writeFile(claim, String(process.pid), { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw error;
    }
    throw new Error(
      'Recovery already started. Verify the recorded process stopped before clearing ' + claim + '.'
    );
  }

  return claim;
}

async function checkedFiles(root, state, manager) {
  const saved = new Map();
  if (
    state.lock !== manager.lockfile ||
    manager.name !== state.manager ||
    manager.version !== state.version
  ) {
    throw new Error('Restore with ' + state.manager + ' ' + state.version);
  }
  for (const name of ['package.json', manager.lockfile]) {
    const data = await bytes(path.join(state.backup, name));
    if (!data || digest(data) !== state.files[name]) {
      throw new Error('Backup checksum mismatch: ' + name);
    }
    await bytes(path.join(root, name));
    saved.set(name, data);
  }
  return saved;
}

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function statePath(root) {
  return path.join(root, '.anglefeint', 'upgrade-state.json');
}

function backupPath(root, id) {
  return path.join(root, '.anglefeint', 'backups', id);
}

async function directory(dir) {
  if (!(await statFile(dir))?.isDirectory()) {
    throw new Error('Expected real directory: ' + dir);
  }
}

async function bytes(file) {
  const stat = await statFile(file);
  if (!stat) {
    return null;
  }
  if (!stat.isFile()) {
    throw new Error('Expected regular file: ' + file);
  }
  return readFile(file);
}

async function replace(file, data) {
  const temp = file + '.' + randomUUID() + '.tmp';
  const existing = await statFile(file);
  if (existing && !existing.isFile()) {
    throw new Error('Cannot restore over a non-file: ' + file);
  }
  await writeFile(temp, data, { flag: 'wx', mode: existing ? existing.mode & 0o777 : 0o600 });
  await rename(temp, file);
}

async function pending(root) {
  const raw = await bytes(statePath(root));
  if (!raw) {
    return;
  }
  const record = JSON.parse(raw);
  if (!/^[a-f0-9-]{36}$/.test(record.id) || !Number.isSafeInteger(record.pid) || record.pid <= 0) {
    throw new Error('Invalid upgrade state. Review .anglefeint/backups.');
  }
  const backup = backupPath(root, record.id);
  for (const dir of [path.dirname(statePath(root)), path.dirname(backup), backup]) {
    await directory(dir);
  }
  return { ...record, backup };
}
