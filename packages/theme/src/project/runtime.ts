import { isLocaleEnabled, localeEntries } from './i18n/home.mjs';
import { defaultThemeConfig } from './defaults.ts';
import type {
  LocaleCode,
  NormalizedLocaleConfig,
  NormalizedThemeI18nConfig,
  ThemeI18nConfig,
} from './schema.ts';

function sanitizeFallbackChain(
  locale: LocaleCode,
  fallback: readonly LocaleCode[] | undefined,
  defaultLocale: LocaleCode,
  supportedLocales: ReadonlySet<LocaleCode>
): LocaleCode[] {
  const fallbackCandidates =
    fallback && fallback.length > 0 ? fallback : locale === defaultLocale ? [] : [defaultLocale];
  const seen = new Set<LocaleCode>();
  const resolved: LocaleCode[] = [];

  for (const candidate of fallbackCandidates) {
    if (
      !candidate ||
      candidate === locale ||
      seen.has(candidate) ||
      !supportedLocales.has(candidate)
    ) {
      continue;
    }
    seen.add(candidate);
    resolved.push(candidate);
  }

  if (locale !== defaultLocale && !seen.has(defaultLocale) && supportedLocales.has(defaultLocale)) {
    resolved.push(defaultLocale);
  }

  return resolved;
}

export function normalizeI18nConfig(config: ThemeI18nConfig): NormalizedThemeI18nConfig {
  const defaultLocale = config.defaultLocale || defaultThemeConfig.i18n.defaultLocale;
  const entries = localeEntries({ locales: config.locales, defaultLocale });
  const supportedLocales = new Set(entries.map(([code]) => code));
  const normalizedLocales: Record<string, NormalizedLocaleConfig> = {};

  for (const [code, localeConfig] of entries) {
    const fallback = sanitizeFallbackChain(
      code,
      localeConfig.meta.fallback,
      defaultLocale,
      supportedLocales
    );

    normalizedLocales[code] = {
      code,
      meta: {
        label: localeConfig.meta.label || code,
        hreflang: localeConfig.meta.hreflang || code,
        ogLocale: localeConfig.meta.ogLocale,
        giscus: localeConfig.meta.giscus,
        enabled: isLocaleEnabled(code, localeConfig.meta, defaultLocale),
        fallback,
      },
      site: {
        homeTitle: localeConfig.site?.homeTitle,
        hero: localeConfig.site?.hero,
      },
      about: localeConfig.about,
      messages: localeConfig.messages,
    };
  }

  return {
    defaultLocale,
    locales: normalizedLocales,
    routing: {
      defaultLocalePrefix:
        config.routing.defaultLocalePrefix || defaultThemeConfig.i18n.routing.defaultLocalePrefix,
    },
  };
}
