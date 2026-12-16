import { createRequire } from 'node:module';
import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { applyConfigPlan } from './config-transaction.mjs';
import { isDeepStrictEqual } from 'node:util';
import { loadProjectModule } from './project-config.mjs';
import { planConfigSplit } from './config-split-plan.mjs';

export const CONFIG_SPLIT_USAGE = 'Usage: astro-theme config split [--dry-run]';
export async function splitConfig({
  root = process.cwd(),
  dryRun = false,
  log = console.log,
  load = loadProjectModule,
} = {}) {
  root = path.resolve(root);
  const entry = path.join(root, 'src/site.config.ts');
  const source = await readFile(entry, 'utf8');
  if ((await lstat(entry)).isSymbolicLink()) {
    throw new Error('The configuration entry must not be a symlink.');
  }
  let ts;
  try {
    ts = createRequire(path.join(root, 'package.json'))('typescript');
  } catch {
    throw new Error(
      'Install this project’s dependencies (including TypeScript) before splitting its config.'
    );
  }
  const plan = planConfigSplit(ts, source, entry);
  if (plan.already) {
    log('[config split] Already modular; no files changed.');
    return { changed: false, already: true, files: [] };
  }
  return applyConfigPlan({
    root,
    relativeEntry: 'src/site.config.ts',
    source,
    files: plan.files,
    dryRun,
    log,
    load,
    command: 'config split',
    verify(before, after) {
      if (!isDeepStrictEqual(before, after)) {
        throw new Error('Resolved configuration changed; migration rejected.');
      }
    },
  });
}
