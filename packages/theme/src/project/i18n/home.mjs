// Shared by the Astro routes and the standalone CLI, without virtual config imports.
export function localeHomePath(locale, defaultLocale, prefixMode) {
  if (locale === defaultLocale && prefixMode === 'never') {
    return '/';
  }
  return `/${locale}/`;
}

/** @param {Pick<import('../schema.ts').ThemeI18nConfig, 'locales' | 'defaultLocale'>} config */
export function localeEntries({ locales, defaultLocale }) {
  if (!Object.keys(locales).length) {
    throw new Error('i18n.locales must register at least one language.');
  }
  if (defaultLocale && !Object.hasOwn(locales, defaultLocale)) {
    throw new Error(
      'i18n.defaultLocale "' + defaultLocale + '" must be registered in i18n.locales.'
    );
  }
  return Object.entries(locales);
}

export function isLocaleEnabled(code, meta, defaultLocale) {
  return code === defaultLocale || meta?.enabled !== false;
}

export function enabledLocales(config) {
  return localeEntries(config)
    .filter(([code, locale]) => isLocaleEnabled(code, locale.meta, config.defaultLocale))
    .map(([code]) => code);
}
