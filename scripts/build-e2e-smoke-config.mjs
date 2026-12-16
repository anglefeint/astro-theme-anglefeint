import { cp, mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';
import { resolveSiteUrl } from './resolve-site-url.mjs';
import { fragmentFixture } from '../tests/fragments-fixture.mjs';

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
    blogPageSize: mod.THEME_CONFIG.theme.blogPageSize,
    defaultLocale: normalized.defaultLocale,
    defaultLocalePrefixMode: normalized.routing.defaultLocalePrefix,
    defaultLocaleOgLocale: normalized.locales[normalized.defaultLocale]?.meta.ogLocale ?? null,
    defaultHomePath,
    enabledLocales,
  };
}

async function main() {
  const payload = await readSmokeConfig();
  await mkdir(path.dirname(outputPath), { recursive: true });
  payload.siteUrl = resolveSiteUrl(payload.siteUrl, repoRoot, ['build']);
  await writeFile(outputPath, `${JSON.stringify(payload)}\n`, 'utf8');
  // Build fixtures before launching parallel browsers, not beside WebGL/animation tests.
  const fixture = await fragmentFixture();
  try {
    await cp(
      'tests/fixtures/reusable-effects.astro',
      path.join(fixture.root, 'src/pages/effects-test.astro')
    );
    // Exercise the shared jump control with the small two-page fixture.
    await fixture.build({ extra: { pagination: { showJumpThreshold: 1 } } });
    await mkdir(path.join(repoRoot, 'acceptance-results'), { recursive: true });
    const directory = await mkdtemp(path.join(repoRoot, 'acceptance-results/fragments-browser-'));
    await cp(path.join(fixture.root, 'dist'), directory, { recursive: true });
    await writeFile(
      path.join(repoRoot, 'tests/e2e/.generated-fragments-config.json'),
      JSON.stringify({ directory })
    );
  } finally {
    await fixture.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
