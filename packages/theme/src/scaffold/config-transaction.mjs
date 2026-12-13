import { lstat, readFile, writeFile, mkdir, open, rename, rm, rmdir } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

// One existing settings file is replaced atomically. All other writes are create-only.
export async function applyConfigPlan({
  root,
  relativeEntry,
  source,
  files,
  dryRun,
  log,
  load,
  command,
  preflight,
  verify,
}) {
  const entry = path.join(root, relativeEntry);
  const targets = [...files.keys()].filter((p) => p !== relativeEntry);
  async function absent(file) {
    try {
      await lstat(file);
      return false;
    } catch (error) {
      if (error.code === 'ENOENT') return true;
      throw error;
    }
  }
  for (const relative of targets) {
    const target = path.join(root, relative);
    for (
      let directory = path.dirname(target);
      directory !== root;
      directory = path.dirname(directory)
    ) {
      try {
        if ((await lstat(directory)).isSymbolicLink())
          throw new Error(`Refusing a symlinked settings directory: ${directory}`);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
    if (!(await absent(target)))
      throw new Error(`Settings file already exists; nothing changed: ${relative}`);
  }
  log(
    `[${command}] ${dryRun ? 'Preview' : 'Plan'}: ${targets.length} new settings files; update ${relativeEntry}.`
  );
  for (const file of targets) log(`  + ${file}`);
  log(`  ~ ${relativeEntry}`);
  if (dryRun) {
    log(`[${command}] Dry run only. No config execution, files, backups or dependencies changed.`);
    return { changed: false, dryRun: true, files: [...files.keys()] };
  }
  // Resolve once before writes, then compare the real assembled result after migration.
  const configEntry = path.join(root, 'src/site.config.ts');
  const before = (await load(configEntry)).THEME_CONFIG;
  if (!before || typeof before !== 'object')
    throw new Error('THEME_CONFIG must export a resolved configuration object.');
  if ((await readFile(entry, 'utf8')) !== source)
    throw new Error('Configuration changed during planning; nothing changed.');
  await preflight?.(before);
  const privateRoot = path.join(root, '.anglefeint');
  if (!(await absent(privateRoot)) && (await lstat(privateRoot)).isSymbolicLink())
    throw new Error('.anglefeint must not be a symlink.');
  await mkdir(privateRoot, { recursive: true });
  const lockPath = path.join(privateRoot, 'config-split.lock');
  let lock;
  try {
    lock = await open(lockPath, 'wx');
  } catch (error) {
    if (error.code === 'EEXIST')
      throw new Error('Another config migration is running; nothing changed.');
    throw error;
  }
  const token = randomUUID();
  const backup = path.join(privateRoot, 'backups', `${command.replace(' ', '-')}-${token}`);
  const stagingEntry = path.join(root, 'src', `.site.config.split-${token}.tmp`);
  const createdFiles = [];
  const createdDirectories = [];
  let replaced = false;
  const transformed = files.get(relativeEntry);
  try {
    // Backups are confined to an existing real private directory, never followed through a link.
    const backups = path.dirname(backup);
    if (!(await absent(backups)) && (await lstat(backups)).isSymbolicLink())
      throw new Error('Backup directory must not be a symlink.');
    await mkdir(backup, { recursive: true });
    await writeFile(path.join(backup, path.basename(entry)), source, { flag: 'wx' });
    await writeFile(
      path.join(backup, 'manifest.json'),
      JSON.stringify({ schema: 1, entry: relativeEntry, created: targets }, null, 2) + '\n',
      { flag: 'wx' }
    );
    for (const relative of targets) {
      const file = path.join(root, relative);
      const missing = [];
      for (
        let directory = path.dirname(file);
        await absent(directory);
        directory = path.dirname(directory)
      )
        missing.unshift(directory);
      for (const directory of missing) {
        await mkdir(directory);
        createdDirectories.push(directory);
      }
      await writeFile(file, files.get(relative), { flag: 'wx' });
      createdFiles.push(relative);
    }
    if ((await readFile(entry, 'utf8')) !== source)
      throw new Error('Configuration changed before replacement.');
    await writeFile(stagingEntry, transformed, { flag: 'wx', mode: (await lstat(entry)).mode });
    await rename(stagingEntry, entry);
    replaced = true;
    const after = (await load(configEntry)).THEME_CONFIG;
    verify(before, after);
    log(`[${command}] Complete. Backup: ${backup}`);
    return { changed: true, files: [...files.keys()], backup };
  } catch (error) {
    // Never overwrite concurrent user edits during rollback.
    if (replaced && (await readFile(entry, 'utf8')) === transformed) await writeFile(entry, source);
    const entryRestored = (await readFile(entry, 'utf8')) === source;
    if (entryRestored) {
      for (const relative of createdFiles.reverse()) {
        const file = path.join(root, relative);
        if ((await readFile(file, 'utf8')) === files.get(relative)) await rm(file);
      }
      for (const directory of createdDirectories.reverse()) {
        try {
          await rmdir(directory);
        } catch (cleanup) {
          if (!['ENOTEMPTY', 'ENOENT'].includes(cleanup.code)) throw cleanup;
        }
      }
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
