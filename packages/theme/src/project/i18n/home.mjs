// Shared by the Astro routes and the standalone CLI, without virtual config imports.
export function localeHomePath(locale, defaultLocale, prefixMode) {
  if (locale === defaultLocale && prefixMode === 'never') {
    return '/';
  }
  return `/${locale}/`;
}
