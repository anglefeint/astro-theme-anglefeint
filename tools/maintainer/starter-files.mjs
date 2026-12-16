import { access, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';
import {
  STARTER_MANAGED_FILES as MANAGED_FILES,
  STARTER_OBSOLETE_FILES,
  STARTER_CONTENT_ROOT,
  starterSourcePath,
} from '../../scripts/starter-manifest.mjs';
import { isExtraPost } from './starter-snapshots.mjs';
const GENERATED_ARTIFACT_PATTERNS = [/^anglefeint-astro-theme-.*\.tgz$/];

export async function writeManagedFilesFromRef(source, repoRoot) {
  const changed = [];
  for (const file of MANAGED_FILES) {
    const bytes = source.read(starterSourcePath(file));
    if (bytes === null) {
      throw new Error('Missing managed source: ' + file);
    }
    const target = path.join(repoRoot, file);
    const existing = (await fileExists(target)) ? await readFile(target) : null;
    if (existing !== null && existing.equals(bytes)) {
      continue;
    }
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, bytes);
    changed.push(file);
  }
  return changed;
}

export async function cleanupObsoleteStarterFiles(repoRoot) {
  const removed = [];
  for (const relPath of STARTER_OBSOLETE_FILES) {
    const fullPath = path.join(repoRoot, relPath);
    if (!(await fileExists(fullPath))) {
      continue;
    }
    await rm(fullPath, { force: true });
    removed.push(relPath);
  }
  return removed;
}

export async function cleanupUnexpectedStarterContent(repoRoot) {
  const contentRoot = path.join(repoRoot, STARTER_CONTENT_ROOT);
  const files = await listLocalFiles(contentRoot, repoRoot);
  const removed = [];

  for (const relPath of files) {
    if (!isExtraPost(relPath)) {
      continue;
    }
    await rm(path.join(repoRoot, relPath), { force: true });
    removed.push(relPath);
  }

  return removed;
}

async function fileExists(filePath) {
  try {
    await access(filePath, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function listRepoRootEntries(repoRoot) {
  try {
    return await readdir(repoRoot);
  } catch {
    return [];
  }
}

async function listLocalFiles(rootPath, baseRoot = rootPath) {
  if (!(await fileExists(rootPath))) {
    return [];
  }

  const entries = await readdir(rootPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(rootPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listLocalFiles(fullPath, baseRoot)));
      continue;
    }
    files.push(path.relative(baseRoot, fullPath).split(path.sep).join('/'));
  }

  return files;
}

export async function cleanupGeneratedArtifacts(repoRoot) {
  const removed = [];
  for (const entry of await listRepoRootEntries(repoRoot)) {
    if (!GENERATED_ARTIFACT_PATTERNS.some((pattern) => pattern.test(entry))) {
      continue;
    }
    await rm(path.join(repoRoot, entry), { force: true, recursive: true });
    removed.push(entry);
  }
  return removed;
}
