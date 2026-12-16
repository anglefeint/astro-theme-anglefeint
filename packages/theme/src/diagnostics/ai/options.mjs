import path from 'node:path';
import { loadProjectModule } from '../../scaffold/project-config.mjs';
import { resolveSiteUrl } from '../../project/site-url.mjs';

export function diagnosticLimits(settings, full) {
  const { timeoutMs = 10000, samplePerLocale = 1, maxRequests = full ? 3000 : 150 } = settings;
  for (const [key, value] of Object.entries({ timeoutMs, samplePerLocale, maxRequests })) {
    if (!Number.isSafeInteger(value) || value < 1 || value > 2147483647) {
      throw new Error('Expected positive integer for site.aiDiagnostics.' + key);
    }
  }

  return { timeoutMs, samplePerLocale, maxRequests };
}

export async function projectOptions(root, args) {
  const project = await loadProjectModule(path.join(root, 'src/site.config.ts'));
  const { site, theme, i18n: raw } = project.THEME_CONFIG;
  const i18n = project.normalizeI18nConfig?.(raw) ?? raw;
  return {
    site: resolveSiteUrl(site.url, root),
    dir: path.join(root, 'dist'),
    defaultLocale: i18n.defaultLocale,
    prefixMode: i18n.routing?.defaultLocalePrefix,
    search: theme?.search?.enabled,
    fragments: theme?.fragments?.enabled === true,
    locales: Object.keys(i18n.locales).filter(
      (code) => code === i18n.defaultLocale || i18n.locales[code].meta?.enabled !== false
    ),
    languages: Object.fromEntries(
      Object.entries(i18n.locales).map(([code, entry]) => [code, entry.meta?.hreflang || code])
    ),
    ard: site.ard?.enabled,
    web: site.webMcp?.enabled,
    settings: site.aiDiagnostics,
    live: args.includes('--live'),
    full: args.includes('--full'),
  };
}
