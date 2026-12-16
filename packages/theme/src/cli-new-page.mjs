#!/usr/bin/env node

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  buildNewPageTemplate,
  isValidNewPageTheme,
  parseNewPageArgs,
  usageNewPage,
  validatePageSlug,
} from './scaffold/new-page.mjs';

const PAGES_ROOT = path.resolve(process.cwd(), 'src/pages/[lang]');

const reservedRoots = new Set([
  'index',
  'about',
  'blog',
  'tags',
  'decoder',
  'dldata',
  'terminal',
  'rss',
]);

async function main() {
  const rawArgs = process.argv.slice(2);
  if (rawArgs.includes('--help') || rawArgs.includes('-h') || rawArgs[0] === 'help') {
    console.log(usageNewPage());
    process.exit(0);
  }

  const { slug, theme: rawTheme } = parseNewPageArgs(process.argv);
  const theme = String(rawTheme || '').toLowerCase();

  if (!slug) {
    console.error(usageNewPage());
    process.exit(1);
  }
  if (!validatePageSlug(slug)) {
    console.error(
      'Invalid page slug. Use lowercase letters, numbers, hyphens, and optional nested paths.'
    );
    process.exit(1);
  }
  await checkRoute(slug.split('/')[0]);
  if (!isValidNewPageTheme(theme)) {
    console.error('Invalid theme. Use one of: base, cyber, ai, hacker, matrix.');
    process.exit(1);
  }

  const targetPath = path.join(PAGES_ROOT, `${slug}.astro`);

  await mkdir(path.dirname(targetPath), { recursive: true });
  try {
    await writeFile(targetPath, buildNewPageTemplate({ slug, theme }), { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw error;
    }
    console.error(`File already exists: ${targetPath}`);
    process.exit(1);
  }

  console.log(`Created page: ${targetPath}`);
  console.log(`Theme: ${theme}`);
  console.log('This route is generated for all locales via getStaticPaths().');
}

async function checkRoute(section) {
  if (reservedRoots.has(section)) {
    throw new Error(
      'This path is reserved for a package-owned standard page. Choose a custom page path.'
    );
  }
  if (section === 'fragments') {
    const { loadProjectModule } = await import('./scaffold/project-config.mjs');
    const { THEME_CONFIG } = await loadProjectModule(path.resolve('src/site.config.ts'));
    if (THEME_CONFIG.theme?.fragments?.enabled) {
      throw new Error('fragments is enabled and owns this route. Choose another custom page path.');
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
