import { cp, mkdtemp, symlink, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);

// Keep injected routes on the package drive on Windows and caches private to each build.
export async function createRenderRoot(prefix, seed) {
  const root = await mkdtemp(path.resolve(prefix));
  try {
    await cp('tests/fixtures/integration-starter-v1', root, { recursive: true });
    const astroConfig = path.join(root, 'astro.config.mjs');
    await writeFile(
      astroConfig,
      (await readFile(astroConfig, 'utf8')).replace(
        'defineConfig({',
        "defineConfig({ cacheDir: './.cache/astro', vite: { cacheDir: './.cache/vite' },"
      )
    );
    await symlink(
      path.resolve('node_modules'),
      path.join(root, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir'
    );
    await seed(root);
    return root;
  } catch (error) {
    await rm(root, { recursive: true, force: true });
    throw error;
  }
}

export async function buildRenderSite(root, config, { clean = false, errorPrefix = '' } = {}) {
  await writeFile(
    path.join(root, 'src/site.config.ts'),
    `import { defineThemeConfig } from '@anglefeint/astro-theme/config';\nexport const THEME_CONFIG = defineThemeConfig(${JSON.stringify(config)});`
  );
  if (clean) {
    await rm(path.join(root, 'dist'), { force: true, recursive: true });
  }
  try {
    await run(process.execPath, [path.resolve('node_modules/astro/bin/astro.mjs'), 'build'], {
      cwd: root,
      maxBuffer: 8 * 1024 * 1024,
    });
  } catch (error) {
    throw new Error(`${errorPrefix}${error.stdout}\n${error.stderr}`, { cause: error });
  }
}
