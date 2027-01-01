#!/usr/bin/env node

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  buildNewPostTemplate,
  formatLocalPostDate,
  loadDefaultCovers,
  parseNewPostArgs,
  pickDefaultCover,
  usageNewPost,
  validatePostSlug,
} from './scaffold/new-post.mjs';
import { publishingConfig, normalizePathForFrontmatter } from './scaffold/shared.mjs';

async function main() {
  const rawArgs = process.argv.slice(2);
  if (rawArgs.includes('--help') || rawArgs.includes('-h') || rawArgs[0] === 'help') {
    console.log(usageNewPost());
    return;
  }
  const { slug, locales: cliLocales } = parseNewPostArgs(process.argv);
  if (!slug) {
    throw new Error(usageNewPost());
  }
  if (!validatePostSlug(slug)) {
    throw new Error('Invalid slug. Use lowercase letters, numbers, and hyphens only.');
  }

  const { locales, languages } = await publishingConfig(
    process.cwd(),
    cliLocales,
    process.env.ANGLEFEINT_LOCALES
  );
  const contentRoot = path.resolve('src/content/blog');
  const defaultCovers = await loadDefaultCovers(path.resolve('src/assets/blog/default-covers'));
  const selectedCover = pickDefaultCover(defaultCovers);
  const pubDate = formatLocalPostDate(new Date());
  const { created, skipped } = await createPosts({
    locales,
    languages,
    slug,
    pubDate,
    selectedCover,
    contentRoot,
  });
  if (created.length) {
    console.log(`Created files:\n${created.map((file) => `- ${file}`).join('\n')}`);
  }
  if (skipped.length) {
    console.log(`Skipped existing files:\n${skipped.map((file) => `- ${file}`).join('\n')}`);
  }
}

async function createPosts({ locales, languages, slug, pubDate, selectedCover, contentRoot }) {
  const created = [];
  const skipped = [];

  for (const locale of locales) {
    const localeDir = path.join(contentRoot, locale);
    const filePath = path.join(localeDir, `${slug}.md`);
    await mkdir(localeDir, { recursive: true });
    const heroImage = selectedCover
      ? normalizePathForFrontmatter(path.relative(localeDir, selectedCover))
      : '';
    try {
      await writeFile(
        filePath,
        buildNewPostTemplate({
          locale,
          slug,
          pubDate,
          heroImage,
          copy: languages[locale]?.messages?.scaffold,
        }),
        {
          flag: 'wx',
        }
      );
      created.push(filePath);
    } catch (error) {
      if (error.code !== 'EEXIST') {
        throw error;
      }
      skipped.push(filePath);
    }
  }
  return { created, skipped };
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
