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

export function buildNewPostTemplate(locale, slug, pubDate, heroImage) {
  const titleByLocale = {
    'pt-br': 'Título do novo artigo',
    de: 'Titel des neuen Beitrags',
    ru: 'Заголовок новой статьи',
    'zh-hant': '新文章標題',
    ja: '新しい記事タイトル',
    ko: '새 글 제목',
    es: 'Título del nuevo artículo',
    zh: '新文章标题',
  };
  const descriptionByLocale = {
    'pt-br': 'Um modelo de artigo em português brasileiro.',
    de: 'Eine Vorlage für einen deutschsprachigen Beitrag.',
    ru: 'Шаблон статьи на русском языке.',
    'zh-hant': '繁體中文文章範本。',
    en: `A short EN post scaffold for "${slug}".`,
    ja: `「${slug}」用の短い日本語記事テンプレートです。`,
    ko: `"${slug}"용 한국어 글 템플릿입니다.`,
    es: `Plantilla breve en español para "${slug}".`,
    zh: `“${slug}”的中文文章模板。`,
  };
  const bodyByLocale = {
    'pt-br': 'Escreva aqui o conteúdo do seu artigo.',
    de: 'Schreibe hier deinen Beitrag.',
    ru: 'Напишите здесь текст своей статьи.',
    'zh-hant': '請在這裡撰寫文章內容。',
    en: `Write your EN content for "${slug}" here.`,
    ja: `ここに「${slug}」の日本語本文を書いてください。`,
    ko: `여기에 "${slug}" 한국어 본문을 작성하세요.`,
    es: `Escribe aquí el contenido en español para "${slug}".`,
    zh: `请在这里填写“${slug}”的中文正文。`,
  };
  const resolvedTitle = titleByLocale[locale] ?? toTitleFromSlug(slug);
  const resolvedDescription =
    descriptionByLocale[locale] ?? `Localized post scaffold for "${slug}" (${locale}).`;
  const resolvedBody = bodyByLocale[locale] ?? `Write your ${locale} content for "${slug}" here.`;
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
