import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';
import { resolveSiteUrl } from '../packages/theme/src/project/site-url.mjs';

const repoRoot = process.cwd();
const siteConfigPath = path.join(repoRoot, 'src/site.config.ts');
const outputPath = path.join(repoRoot, 'tests/e2e/.generated-smoke-config.json');

async function readSmokeConfig() {
  const mod = await loadProjectModule(siteConfigPath);
  const normalized = mod.normalizeI18nConfig(mod.THEME_CONFIG.i18n);
  const enabledLocales = Object.values(normalized.locales)
    .filter((locale) => locale.meta.enabled)
    .map((locale) => ({
      code: locale.code,
      hreflang: locale.meta.hreflang,
    }));
  const defaultHomePath =
    normalized.routing.defaultLocalePrefix === 'always'
      ? '/' + normalized.defaultLocale + '/'
      : '/';
  return {
    siteUrl: mod.THEME_CONFIG.site.url,
    defaultLocale: normalized.defaultLocale,
    defaultLocaleOgLocale: normalized.locales[normalized.defaultLocale].meta.ogLocale,
    defaultHomePath,
    enabledLocales,
  };
}

async function main() {
  const payload = await readSmokeConfig();
  payload.siteUrl = resolveSiteUrl(payload.siteUrl, repoRoot, ['build']);
  await writeFile(outputPath, `${JSON.stringify(payload)}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
