import path from 'node:path';
import { enabledLocales, localeEntries } from '../../project/i18n/home.mjs';
import {
  defaults,
  diagnosticRequestLimit,
  loadProjectModule,
} from '../../scaffold/project-config.mjs';
import { resolveSiteUrl } from '../../project/site-url.mjs';

export function diagnosticLimits(settings, full) {
  const {
    timeoutMs,
    samplePerLocale,
    maxRequests = full ? diagnosticRequestLimit.full : diagnosticRequestLimit.sample,
  } = { ...defaults.site.aiDiagnostics, ...settings };
  for (const [key, value] of Object.entries({ timeoutMs, samplePerLocale, maxRequests })) {
    if (!Number.isSafeInteger(value) || value < 1 || value > 2147483647) {
      throw new Error('Expected positive integer for site.aiDiagnostics.' + key);
    }
  }

  return { timeoutMs, samplePerLocale, maxRequests };
}

export async function projectOptions(root, args) {
  const project = await loadProjectModule(path.join(root, 'src/site.config.ts'));
  const { site, theme, i18n } = project.THEME_CONFIG;
  return {
    site: resolveSiteUrl(site.url, root),
    dir: path.join(root, 'dist'),
    defaultLocale: i18n.defaultLocale,
    prefixMode: i18n.routing.defaultLocalePrefix,
    search: theme.search.enabled,
    fragments: theme.fragments.enabled,
    locales: enabledLocales(i18n),
    languages: Object.fromEntries(
      localeEntries(i18n).map(([code, entry]) => [code, entry.meta?.hreflang || code])
    ),
    ard: site.ard.enabled,
    web: site.webMcp.enabled,
    settings: site.aiDiagnostics,
    live: args.includes('--live'),
    full: args.includes('--full'),
  };
}
