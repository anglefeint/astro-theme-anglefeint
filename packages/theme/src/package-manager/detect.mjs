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

export async function detect(
  root,
  pkg,
  { strict = true, executeCommand = execute, expectedLock } = {}
) {
  if (process.versions.bun) {
    throw new Error('Run the theme CLI under Node.js. Bun can manage dependencies.');
  }
  if (strict) {
    await rejectWorkspace(root, pkg);
  }

  const lock = await detectLock(root, expectedLock);
  const declared = pkg.packageManager?.split('@')[0];
  const adapter = selectAdapter(lock, declared, strict);
  const version = await managerVersion(
    root,
    adapter.name,
    declared ? pkg.packageManager : undefined,
    executeCommand
  );
  if (adapter !== classic) {
    return { adapter, version };
  }
  const yarn = await yarnAdapter(
    root,
    pkg,
    { lock, version, inspectLock: Boolean(lock && !expectedLock) },
    executeCommand
  );
  return { adapter: yarn, version };
}

export async function statFile(file) {
  try {
    return await lstat(file);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}

async function rejectWorkspace(root, pkg) {
  for (let dir = root; ; dir = path.dirname(dir)) {
    const manifest = path.join(dir, 'package.json');
    if (dir !== root) {
      pkg = (await statFile(manifest)) ? JSON.parse(await readFile(manifest, 'utf8')) : {};
    }
    if (pkg.workspaces || (await statFile(path.join(dir, 'pnpm-workspace.yaml')))) {
      throw new Error('Workspace upgrades are not supported. Use a standalone project.');
    }
    if (dir === path.dirname(dir)) {
      break;
    }
  }
}

async function detectLock(root, expectedLock) {
  const found = [];
  for (const file of [...managers.map((m) => m.lockfile), 'bun.lockb', 'npm-shrinkwrap.json']) {
    const stat = await statFile(path.join(root, file));
    if (!stat) {
      continue;
    }
    if (!stat.isFile()) {
      throw new Error('Expected a regular lockfile: ' + file);
    }
    found.push(file);
  }
  if (found.length > 1 || (expectedLock && found.length && found[0] !== expectedLock)) {
    throw new Error(
      'Conflicting lockfiles: ' + found.join(', ') + '. No conversion was attempted.'
    );
  }

  return found[0] ?? expectedLock;
}

function selectAdapter(lock, declared, strict) {
  const adapter = managers.find((m) =>
    lock ? m.lockfile === lock : m.name === (declared ?? 'npm')
  );
  if (!adapter) {
    throw new Error('Unsupported package manager or lockfile: ' + (lock ?? declared));
  }
  if (strict && !lock) {
    throw new Error(adapter.lockfile + ' is required for recoverable upgrades.');
  }
  if (declared && declared !== adapter.name) {
    throw new Error('packageManager conflicts with ' + lock);
  }

  return adapter;
}

async function managerVersion(root, name, packageManager, executeCommand) {
  const version = (await executeCommand(name, ['--version'], root)).trim();
  if (!semver.valid(version)) {
    throw new Error('Cannot identify ' + name + ' version.');
  }
  if (packageManager) {
    const pinned = packageManager.slice(name.length + 1);
    if (!semver.valid(pinned) || !semver.eq(version, pinned)) {
      throw new Error('Use the declared package manager: ' + packageManager);
    }
  }

  return version;
}

async function yarnAdapter(root, pkg, { lock, version, inspectLock }, executeCommand) {
  // During recovery the live lock may be truncated. The snapshot binds the exact CLI version.
  const modernLock =
    inspectLock && (await readFile(path.join(root, lock), 'utf8')).includes('__metadata:');
  if (
    ![1, 4].includes(semver.major(version)) ||
    (inspectLock && modernLock !== version.startsWith('4.'))
  ) {
    throw new Error('Yarn version and lockfile must match (Classic or Yarn 4).');
  }
  if (version.startsWith('4.')) {
    if (
      (await executeCommand('yarn', ['config', 'get', 'nodeLinker'], root)).trim() !==
      'node-modules'
    ) {
      throw new Error('Only Yarn 4 node-modules is supported. PnP projects cannot upgrade.');
    }
  }
  if (
    pkg.installConfig?.pnp ||
    (await statFile(path.join(root, '.pnp.cjs'))) ||
    (await statFile(path.join(root, '.pnp.js')))
  ) {
    throw new Error('Yarn PnP is not supported.');
  }

  return version.startsWith('4.') ? modern : classic;
}
