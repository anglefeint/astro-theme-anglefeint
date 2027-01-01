import path from 'node:path';

// Explicit overrides must also work in a project with an unreadable configuration.
export async function publishingLocales(root, cliLocales, envLocales) {
  return (await publishingConfig(root, cliLocales, envLocales)).locales;
}

export async function publishingConfig(root, cliLocales, envLocales) {
  const { loadPublishingConfig } = await import('./project-config.mjs');
  if (!cliLocales && !envLocales) {
    return loadPublishingConfig(root);
  }

  const locales = resolveLocales({ cliLocales, envLocales });
  // Explicit targets can be scaffolded before the project's configuration is valid.
  const project = await loadPublishingConfig(root).catch(() => undefined);
  return { locales, languages: project?.languages ?? {} };
}
function resolveLocales({ cliLocales, envLocales }) {
  const raw = cliLocales || envLocales;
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
    .map((segment) => segment[0].toUpperCase() + segment.slice(1))
    .join(' ');
}

export function validatePostSlug(slug) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function validatePageSlug(slug) {
  const parts = slug.split('/');
  return parts.every(validatePostSlug);
}

export function normalizePathForFrontmatter(filePath) {
  return filePath.split(path.sep).join('/');
}
