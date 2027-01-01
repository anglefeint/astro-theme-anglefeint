import { catalog } from '../i18n/catalog.mjs';
import path from 'node:path';
import { readdir } from 'node:fs/promises';
import { randomIndex } from '../utils/random/index.js';
import { toTitleFromSlug, validatePostSlug } from './shared.mjs';

export function usageNewPost() {
  return 'Usage: anglefeint-new-post <slug> [--locales en,fr,...]';
}

export function parseNewPostArgs(argv) {
  const args = argv.slice(2);
  const positional = [];
  let locales = '';

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token === '--locales') {
      if (!args[i + 1] || args[i + 1].startsWith('--')) {
        throw new Error('Missing locales. Example: --locales en,fr');
      }
      locales = args[i + 1];
      i += 1;
      continue;
    }
    positional.push(token);
  }

  return { slug: positional[0], locales };
}

export function formatLocalPostDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function buildNewPostTemplate({ locale, slug, pubDate, heroImage, copy }) {
  const labels = { ...catalog[locale]?.messages.scaffold, ...copy };
  const resolvedTitle = (labels.title || toTitleFromSlug(slug))
    .replaceAll('{slug}', slug)
    .replaceAll("'", "''");
  const resolvedDescription = (
    labels.description ?? 'Localized post scaffold for "{slug}" (' + locale + ').'
  )
    .replaceAll('{slug}', slug)
    .replaceAll("'", "''");
  const resolvedBody = (
    labels.body ?? 'Write your ' + locale + ' content for "{slug}" here.'
  ).replaceAll('{slug}', slug);
  return `---
title: '${resolvedTitle}'
subtitle: ''
description: '${resolvedDescription}'
pubDate: '${pubDate}'
${heroImage ? `heroImage: '${heroImage}'` : ''}
---

${resolvedBody}
`;
}

export async function loadDefaultCovers(defaultCoversRoot) {
  try {
    const entries = await readdir(defaultCoversRoot, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && /\.(webp|png|jpe?g)$/i.test(entry.name))
      .map((entry) => path.join(defaultCoversRoot, entry.name))
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

export function pickDefaultCover(defaultCovers, chooseIndex = randomIndex) {
  if (defaultCovers.length === 0) {
    return '';
  }
  return defaultCovers[chooseIndex(defaultCovers.length)];
}

export { validatePostSlug };
