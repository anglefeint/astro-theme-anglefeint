import { cp, mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import os from 'node:os';
import process from 'node:process';
import { STARTER_SETTINGS_FILES, starterSourcePath } from '../../scripts/starter-manifest.mjs';
import path from 'node:path';
import { createJiti } from 'jiti';

export function projectRuntime(root = path.resolve()) {
  const project = path.resolve('packages/theme/src/project');
  const jiti = createJiti(import.meta.url, {
    moduleCache: false,
    fsCache: false,
    alias: {
      '@anglefeint/user-config': path.join(root, 'src/site.config.ts'),
      '@anglefeint/site-config': path.join(project, 'config'),
      '@anglefeint/site-i18n': path.join(project, 'i18n'),
    },
  });
  return (file) => jiti.import(path.resolve(project, file));
}

export async function starterSettings(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint personal settings '));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const file of ['src/site.config.ts', ...STARTER_SETTINGS_FILES]) {
    const target = path.join(root, file);
    await mkdir(path.dirname(target), { recursive: true });
    await cp(starterSourcePath(file), target);
  }
  await symlink(
    path.resolve('node_modules'),
    path.join(root, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir'
  );
  return root;
}
