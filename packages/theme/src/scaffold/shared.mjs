import path from 'node:path';

// Explicit overrides must also work in a project with an unreadable configuration.
export async function publishingLocales(root, cliLocales, envLocales) {
  if (cliLocales || envLocales) {
    return resolveLocales({ cliLocales, envLocales });
  }
  const { loadProjectLocales } = await import('./project-config.mjs');
  return loadProjectLocales(root);
}
export function resolveLocales({ cliLocales, envLocales, defaultLocales }) {
  const raw = cliLocales || envLocales || '';
  if (!raw) {
    return [...defaultLocales];
  }
  const parsed = raw
    .split(',')
    .map((locale) => locale.trim())
    .filter(Boolean)
    .map((locale) => locale.toLowerCase());
  if (parsed.length === 0) {
    throw new Error('Locales list is empty. Example: --locales en,fr');
  }
  const invalid = parsed.find((locale) => !/^[a-z]{2,3}(?:-[a-z0-9]+)?$/.test(locale));
  if (invalid) {
    throw new Error(`Invalid locale "${invalid}".`);
  }
  return [...new Set(parsed)];
}

export function toTitleFromSlug(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((segment) => segment[0].toUpperCase() + segment.slice(1))
    .join(' ');
}

export function validatePostSlug(slug) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function validatePageSlug(slug) {
  if (!slug) {
    return false;
  }
  if (slug.startsWith('/') || slug.endsWith('/')) {
    return false;
  }
  const parts = slug.split('/');
  return parts.every(validatePostSlug);
}

export function hashString(input) {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  }
  return hash >>> 0;
}

export function normalizePathForFrontmatter(filePath) {
  return filePath.split(path.sep).join('/');
}
