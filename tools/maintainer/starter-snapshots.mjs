import process from 'node:process';
import { starterPackageDrift } from '../../scripts/starter-package.mjs';
import { readGitSnapshot } from '../../scripts/git-snapshot.mjs';

import {
  STARTER_MANAGED_FILES as MANAGED_FILES,
  STARTER_CONTENT_MANAGED_FILES,
  STARTER_CONTENT_ROOT,
  STARTER_OBSOLETE_FILES,
  starterSourcePath,
} from '../../scripts/starter-manifest.mjs';

export const STARTER_PACKAGE_JSON = 'package.json';
export const STARTER_PACKAGE_LOCK = 'package-lock.json';
const THEME_PACKAGE_JSON = 'packages/theme/package.json';
export const STARTER_SYNC_FILES = [STARTER_PACKAGE_JSON, STARTER_PACKAGE_LOCK];

const STARTER_CONTENT_MANAGED_SET = new Set(STARTER_CONTENT_MANAGED_FILES);

export async function readFromGitOrNullBuffer(ref, filePath) {
  return (await readGitSnapshot(process.cwd(), ref, [filePath])).read(filePath);
}

export async function loadStarterSnapshots({
  root = process.cwd(),
  from = 'main',
  target = 'starter',
} = {}) {
  const sourcePaths = [
    ...new Set([...MANAGED_FILES.map(starterSourcePath), STARTER_PACKAGE_JSON, THEME_PACKAGE_JSON]),
  ];
  const targetPaths = [...new Set([...MANAGED_FILES, ...STARTER_SYNC_FILES])];
  const source = await readGitSnapshot(root, from, sourcePaths);
  const destination = await readGitSnapshot(root, target, targetPaths);
  return { source, destination };
}

export function snapshotJson(snapshot, file) {
  const bytes = snapshot.read(file);
  if (bytes === null) {
    return null;
  }
  return JSON.parse(bytes.toString('utf8'));
}

export function themeRange(snapshot) {
  const pkg = snapshotJson(snapshot, THEME_PACKAGE_JSON);
  if (!pkg || !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(pkg.version)) {
    throw new Error('Invalid source theme version.');
  }
  return '^' + pkg.version;
}

export function collectDrift(source, destination) {
  const changed = [];
  for (const file of MANAGED_FILES) {
    const a = source.read(starterSourcePath(file)),
      b = destination.read(file);
    if (a === null || b === null || !a.equals(b)) {
      changed.push(file);
    }
  }
  for (const file of STARTER_OBSOLETE_FILES) {
    if (destination.files.has(file)) {
      changed.push(file);
    }
  }
  for (const file of destination.files.keys()) {
    if (isExtraPost(file)) {
      changed.push(file);
    }
  }

  collectPackageDrift(source, destination, changed);
  return [...new Set(changed)];
}
function collectPackageDrift(source, destination, changed) {
  const range = themeRange(source);
  const pkg = snapshotJson(destination, STARTER_PACKAGE_JSON);
  if (
    !pkg ||
    starterPackageDrift(snapshotJson(source, STARTER_PACKAGE_JSON), pkg, range).length ||
    pkg.dependencies?.['@anglefeint/astro-theme'] !== range
  ) {
    changed.push(STARTER_PACKAGE_JSON);
  }
  const lock = snapshotJson(destination, STARTER_PACKAGE_LOCK);
  const version =
    lock?.packages?.['node_modules/@anglefeint/astro-theme']?.version ??
    lock?.dependencies?.['@anglefeint/astro-theme']?.version;
  if (version !== range.slice(1)) {
    changed.push(STARTER_PACKAGE_LOCK);
  }
}

export function isExtraPost(file) {
  return (
    file.startsWith(STARTER_CONTENT_ROOT + '/') &&
    file.endsWith('.md') &&
    !STARTER_CONTENT_MANAGED_SET.has(file)
  );
}
