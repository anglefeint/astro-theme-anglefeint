import { lstat, readFile, writeFile, mkdir, open, rename, rm, rmdir } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

// One existing settings file is replaced atomically. All other writes are create-only.
export async function applyConfigPlan(plan) {
  const { root, relativeEntry, files, command, log, load, verify } = plan;
  const entry = path.join(root, relativeEntry);
  const targets = [...files.keys()].filter((file) => file !== relativeEntry);
  await checkTargets(root, targets);
  describePlan(plan, targets);
  if (plan.dryRun) {
    log(`[${command}] Dry run only. No config execution, files, backups or dependencies changed.`);
    return { changed: false, dryRun: true, files: [...files.keys()] };
  }

  const configEntry = path.join(root, 'src/site.config.ts');
  const before = await checkSource(plan, entry, configEntry);
  const { lock, lockPath, privateRoot } = await acquireLock(root);
  const token = randomUUID();
  const backup = path.join(privateRoot, 'backups', `${command.replace(' ', '-')}-${token}`);
  const stagingEntry = path.join(root, 'src', `.site.config.data-init-${token}.tmp`);

  const created = { files: [], directories: [] };
  let replaced = false;
  const transformed = files.get(relativeEntry);
  try {
    await saveBackup(backup, plan, targets);
    await createTargets(plan, targets, created);
    await replaceEntry(entry, stagingEntry, plan.source, transformed);
    replaced = true;
    const after = (await load(configEntry)).THEME_CONFIG;
    verify(before, after);
    log(`[${command}] Complete. Backup: ${backup}`);
    return { changed: true, files: [...files.keys()], backup };
  } catch (error) {
    const entryRestored = await restoreEntry(entry, plan.source, transformed, replaced);
    if (entryRestored) {
      await removeCreated(plan, created);
    }
    throw new Error(
      `${command} failed: ${error.message}. ${entryRestored ? 'Original configuration restored.' : 'Concurrent changes retained; recover manually.'} Backup: ${backup}`,
      { cause: error }
    );
  } finally {
    await rm(stagingEntry, { force: true });
    await lock.close();
    await rm(lockPath);
  }
}

async function checkTargets(root, targets) {
  for (const relative of targets) {
    const target = path.join(root, relative);
    for (
      let directory = path.dirname(target);
      directory !== root;
      directory = path.dirname(directory)
    ) {
      if ((await existingStat(directory))?.isSymbolicLink()) {
        throw new Error(`Refusing a symlinked settings directory: ${directory}`);
      }
    }
    if (await existingStat(target)) {
      throw new Error(`Settings file already exists; nothing changed: ${relative}`);
    }
  }
}

function describePlan({ command, dryRun, relativeEntry, log }, targets) {
  log(
    `[${command}] ${dryRun ? 'Preview' : 'Plan'}: ${targets.length} new settings files; update ${relativeEntry}.`
  );
  for (const file of targets) {
    log(`  + ${file}`);
  }
  log(`  ~ ${relativeEntry}`);
}

async function checkSource({ load, source, preflight }, entry, configEntry) {
  const before = (await load(configEntry)).THEME_CONFIG;
  if (!before || typeof before !== 'object') {
    throw new Error('THEME_CONFIG must export a resolved configuration object.');
  }
  if ((await readFile(entry, 'utf8')) !== source) {
    throw new Error('Configuration changed during planning; nothing changed.');
  }
  await preflight?.(before);

  return before;
}

async function acquireLock(root) {
  const privateRoot = path.join(root, '.anglefeint');
  if ((await existingStat(privateRoot))?.isSymbolicLink()) {
    throw new Error('.anglefeint must not be a symlink.');
  }
  await mkdir(privateRoot, { recursive: true });
  const lockPath = path.join(privateRoot, 'data-init.lock');
  let lock;
  try {
    lock = await open(lockPath, 'wx');
  } catch (error) {
    if (error.code === 'EEXIST') {
      throw new Error('Another config migration is running; nothing changed.');
    }
    throw error;
  }

  return { lock, lockPath, privateRoot };
}

async function saveBackup(backup, { source, relativeEntry }, targets) {
  // Backups are confined to an existing real private directory, never followed through a link.
  const backups = path.dirname(backup);
  if ((await existingStat(backups))?.isSymbolicLink()) {
    throw new Error('Backup directory must not be a symlink.');
  }
  await mkdir(backup, { recursive: true });
  await writeFile(path.join(backup, path.basename(relativeEntry)), source, { flag: 'wx' });
  await writeFile(
    path.join(backup, 'manifest.json'),
    JSON.stringify({ schema: 1, entry: relativeEntry, created: targets }, null, 2) + '\n',
    { flag: 'wx' }
  );
}

async function createTargets({ root, files }, targets, created) {
  for (const relative of targets) {
    const file = path.join(root, relative);
    const missing = [];
    for (
      let directory = path.dirname(file);
      !(await existingStat(directory));
      directory = path.dirname(directory)
    ) {
      missing.unshift(directory);
    }
    for (const directory of missing) {
      await mkdir(directory);
      created.directories.push(directory);
    }
    await writeFile(file, files.get(relative), { flag: 'wx' });
    created.files.push(relative);
  }
}

async function replaceEntry(entry, stagingEntry, source, transformed) {
  if ((await readFile(entry, 'utf8')) !== source) {
    throw new Error('Configuration changed before replacement.');
  }
  await writeFile(stagingEntry, transformed, { flag: 'wx', mode: (await lstat(entry)).mode });
  await rename(stagingEntry, entry);
}

async function restoreEntry(entry, source, transformed, replaced) {
  // Never overwrite concurrent user edits during rollback.
  if (replaced && (await readFile(entry, 'utf8')) === transformed) {
    await writeFile(entry, source);
  }

  return (await readFile(entry, 'utf8')) === source;
}

async function removeCreated({ root, files }, created) {
  for (const relative of created.files.reverse()) {
    const file = path.join(root, relative);
    if ((await readFile(file, 'utf8')) === files.get(relative)) {
      await rm(file);
    }
  }
  for (const directory of created.directories.reverse()) {
    try {
      await rmdir(directory);
    } catch (cleanup) {
      if (!['ENOTEMPTY', 'ENOENT'].includes(cleanup.code)) {
        throw cleanup;
      }
    }
  }
}

async function existingStat(file) {
  try {
    return await lstat(file);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}
