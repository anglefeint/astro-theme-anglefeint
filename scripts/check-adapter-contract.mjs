import { execFile } from 'node:child_process';
import { readFile, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { REQUIRED_ADAPTER_TARGET_FILES } from './starter-manifest.mjs';

const execFileAsync = promisify(execFile);

const REQUIRED_VITE_ALIASES = [
  '@anglefeint/site-config',
  '@anglefeint/site-i18n',
  '@anglefeint/theme-default-i18n',
];
const REQUIRED_TSCONFIG_PATHS = [
  '@anglefeint/site-config',
  '@anglefeint/site-config/*',
  '@anglefeint/site-i18n',
  '@anglefeint/site-i18n/*',
  '@anglefeint/theme-default-i18n',
];

// Only copied adapters expose these exports.
const smokeChecks = [
  ['defaultLocaleMatches', 'i18n default locale wiring is inconsistent.'],
  ['enabledLocalesValid', 'enabled locales are not derived from config.'],
  ['enabledLocaleLabelsValid', 'enabled locale labels are not exposed correctly.'],
  ['siteAdapterValid', 'src/config/site.ts does not map THEME_CONFIG correctly.'],
  ['aboutAdapterValid', 'src/config/about.ts does not expose a valid about selector.'],
  ['themeAdapterValid', 'src/config/theme.ts does not map theme settings correctly.'],
  ['socialAdapterValid', 'src/config/social.ts does not expose social links correctly.'],
  ['configIndexValid', 'src/config/index.ts re-exports are incomplete.'],
];

async function main() {
  const cwd = process.cwd();
  const tsconfig = JSON.parse(await readFile(path.join(cwd, 'tsconfig.json'), 'utf8'));
  const issues =
    tsconfig.extends === '@anglefeint/astro-theme/tsconfig'
      ? await checkPackageIntegration(cwd)
      : await checkCopiedAdapters(cwd, tsconfig);
  if (issues.length > 0) {
    console.error('Adapter contract check failed:');
    for (const issue of issues) {
      console.error(`- ${issue}`);
    }
    process.exit(1);
  }

  console.log('Adapter contract check passed.');
}

async function checkPackageIntegration(cwd) {
  const { loadProjectModule } = await import('../packages/theme/src/scaffold/project-config.mjs');
  const { default: config } = await loadProjectModule(path.join(cwd, 'astro.config.mjs'));
  const integrations = config.integrations?.flat(Infinity) ?? [];
  if (!integrations.some((integration) => integration?.name === 'anglefeint-project')) {
    return ['astro.config.mjs must register the anglefeint-project integration.'];
  }
  return [];
}

async function checkCopiedAdapters(cwd, tsconfig) {
  const issues = await checkAdapterFiles(cwd, tsconfig);
  const smoke = await runAdapterSmokeCheck(cwd);
  for (const [key, message] of smokeChecks) {
    if (!smoke[key]) {
      issues.push('Adapter smoke check failed: ' + message);
    }
  }
  return issues;
}

async function checkAdapterFiles(cwd, tsconfig) {
  const issues = [];
  for (const rel of REQUIRED_ADAPTER_TARGET_FILES) {
    const exists = await fileExists(path.join(cwd, rel));
    if (!exists) {
      issues.push(`Missing required adapter file: ${rel}`);
    }
  }

  const astroConfig = await readFile(path.join(cwd, 'astro.config.mjs'), 'utf8');
  checkAliases(astroConfig, tsconfig, issues);
  return issues;
}

function checkAliases(astroConfig, tsconfig, issues) {
  for (const alias of REQUIRED_VITE_ALIASES) {
    if (!astroConfig.includes(`'${alias}'`) && !astroConfig.includes(`"${alias}"`)) {
      issues.push(`astro.config.mjs is missing vite alias: ${alias}`);
    }
  }

  const paths = tsconfig?.compilerOptions?.paths ?? {};
  for (const key of REQUIRED_TSCONFIG_PATHS) {
    if (!(key in paths)) {
      issues.push(`tsconfig.json is missing compilerOptions.paths entry: ${key}`);
    }
  }
}

async function fileExists(filePath) {
  try {
    await access(filePath, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function runAdapterSmokeCheck(cwd) {
  const smokeSource = `
    import path from 'node:path';
    import { loadProjectModule } from '@anglefeint/astro-theme/utils/project-config';

    const root = process.cwd();
    const importModule = (relPath) => loadProjectModule(path.join(root, relPath));

    const [
      siteConfig,
      configIndex,
      i18nConfig,
      i18nRuntime,
      siteAdapter,
      aboutAdapter,
      themeAdapter,
      socialAdapter,
    ] = await Promise.all([
      importModule('src/site.config.ts'),
      importModule('src/config/index.ts'),
      importModule('src/i18n/config.ts'),
      importModule('src/i18n/runtime.ts'),
      importModule('src/config/site.ts'),
      importModule('src/config/about.ts'),
      importModule('src/config/theme.ts'),
      importModule('src/config/social.ts'),
    ]);

    const defaultLocale = i18nConfig.DEFAULT_LOCALE;
    const aboutConfig = aboutAdapter.getAboutConfig(defaultLocale);
    const payload = {
      defaultLocaleMatches:
        defaultLocale === siteConfig.THEME_CONFIG.i18n.defaultLocale &&
        defaultLocale === i18nRuntime.DEFAULT_LOCALE,
      enabledLocalesValid:
        Array.isArray(i18nConfig.ENABLED_LOCALES) &&
        i18nConfig.ENABLED_LOCALES.length > 0 &&
        i18nConfig.ENABLED_LOCALES.includes(defaultLocale),
      enabledLocaleLabelsValid:
        typeof i18nConfig.ENABLED_LOCALE_LABELS?.[defaultLocale] === 'string' &&
        i18nConfig.ENABLED_LOCALE_LABELS[defaultLocale].length > 0,
      siteAdapterValid:
        siteAdapter.SITE_TITLE === siteConfig.THEME_CONFIG.site.title &&
        siteAdapter.SITE_DESCRIPTION === siteConfig.THEME_CONFIG.site.description &&
        siteAdapter.SITE_AUTHOR === siteConfig.THEME_CONFIG.site.author &&
        siteAdapter.SITE_TAGLINE === siteConfig.THEME_CONFIG.site.tagline &&
        typeof siteAdapter.getSiteHero(defaultLocale) === 'string',
      aboutAdapterValid:
        typeof aboutAdapter.getAboutConfig === 'function' &&
        typeof aboutConfig.metaLine === 'string',
      themeAdapterValid:
        themeAdapter.THEME.BLOG_PAGE_SIZE === siteConfig.THEME_CONFIG.theme.blogPageSize &&
        themeAdapter.THEME.HOME_LATEST_COUNT === siteConfig.THEME_CONFIG.theme.homeLatestCount &&
        themeAdapter.THEME.ABOUT_PAGE_ENABLED === siteConfig.THEME_CONFIG.theme.enableAboutPage,
      socialAdapterValid: Array.isArray(socialAdapter.SOCIAL_LINKS),
      configIndexValid:
        typeof configIndex.SITE_TITLE === 'string' &&
        typeof configIndex.getAboutConfig === 'function' &&
        typeof configIndex.SOCIAL_LINKS !== 'undefined',
    };

    process.stdout.write(JSON.stringify(payload));
  `;

  const { stdout } = await execFileAsync(
    process.execPath,
    ['--input-type=module', '--eval', smokeSource],
    {
      cwd,
      maxBuffer: 20 * 1024 * 1024,
      encoding: 'utf8',
    }
  );

  return JSON.parse(stdout);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
