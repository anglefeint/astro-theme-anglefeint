import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import semver from 'semver';
import { npm } from './npm.mjs';
import { pnpm } from './pnpm.mjs';
import { classic, modern } from './yarn.mjs';
import { bun } from './bun.mjs';
import { execute } from './execute.mjs';

const managers = [npm, pnpm, classic, bun];
export async function statFile(file) {
  try {
    return await lstat(file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function rejectWorkspace(root, pkg) {
  for (let dir = root; ; dir = path.dirname(dir)) {
    const manifest = path.join(dir, 'package.json');
    if (dir !== root)
      pkg = (await statFile(manifest)) ? JSON.parse(await readFile(manifest, 'utf8')) : {};
    if (pkg.workspaces || (await statFile(path.join(dir, 'pnpm-workspace.yaml'))))
      throw new Error('Workspace upgrades are not supported. Use a standalone project.');
    if (dir === path.dirname(dir)) break;
  }
}

export async function detect(
  root,
  pkg,
  { strict = true, executeCommand = execute, expectedLock } = {}
) {
  if (process.versions.bun)
    throw new Error('Run the theme CLI under Node.js. Bun can manage dependencies.');
  if (strict) await rejectWorkspace(root, pkg);
  const found = [];
  for (const file of [...managers.map((m) => m.lockfile), 'bun.lockb', 'npm-shrinkwrap.json']) {
    const stat = await statFile(path.join(root, file));
    if (!stat) continue;
    if (!stat.isFile()) throw new Error('Expected a regular lockfile: ' + file);
    found.push(file);
  }
  if (found.length > 1 || (expectedLock && found.length && found[0] !== expectedLock))
    throw new Error(
      'Conflicting lockfiles: ' + found.join(', ') + '. No conversion was attempted.'
    );
  const lock = found[0] ?? expectedLock;
  const declared = pkg.packageManager?.split('@')[0];
  let adapter = managers.find((m) => (lock ? m.lockfile === lock : m.name === (declared ?? 'npm')));
  if (!adapter) throw new Error('Unsupported package manager or lockfile: ' + (lock ?? declared));
  if (strict && !lock) throw new Error(adapter.lockfile + ' is required for recoverable upgrades.');
  if (declared && declared !== adapter.name)
    throw new Error('packageManager conflicts with ' + lock);
  const version = (await executeCommand(adapter.name, ['--version'], root)).trim();
  if (!semver.valid(version)) throw new Error('Cannot identify ' + adapter.name + ' version.');
  if (declared) {
    const pinned = pkg.packageManager.slice(declared.length + 1);
    if (!semver.valid(pinned) || !semver.eq(version, pinned))
      throw new Error('Use the declared package manager: ' + pkg.packageManager);
  }
  if (adapter === classic) {
    // During recovery the live lock may be truncated. The snapshot binds the exact CLI version.
    const inspectLock = found.length && !expectedLock;
    const modernLock =
      inspectLock && (await readFile(path.join(root, lock), 'utf8')).includes('__metadata:');
    if (
      ![1, 4].includes(semver.major(version)) ||
      (inspectLock && modernLock !== version.startsWith('4.'))
    )
      throw new Error('Yarn version and lockfile must match (Classic or Yarn 4).');
    if (version.startsWith('4.')) {
      if (
        (await executeCommand('yarn', ['config', 'get', 'nodeLinker'], root)).trim() !==
        'node-modules'
      )
        throw new Error('Only Yarn 4 node-modules is supported. PnP projects cannot upgrade.');
      adapter = modern;
    }
    if (
      pkg.installConfig?.pnp ||
      (await statFile(path.join(root, '.pnp.cjs'))) ||
      (await statFile(path.join(root, '.pnp.js')))
    )
      throw new Error('Yarn PnP is not supported.');
  }
  return { adapter, version };
}
