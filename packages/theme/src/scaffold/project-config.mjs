import path from 'node:path';
import { createRequire } from 'node:module';
import { createJiti } from 'jiti';
import { enabledLocales } from '../project/i18n/home.mjs';

export async function loadProjectModule(file) {
  // JSON imports use Node's cache even when Jiti's module cache is off.
  if (path.basename(file) === 'site.config.ts') {
    const settings = path.resolve(path.dirname(file), 'settings') + path.sep;
    const { cache } = createRequire(import.meta.url);
    for (const id of Object.keys(cache)) {
      if (id.startsWith(settings) && id.endsWith('.json')) {
        delete cache[id];
      }
    }
  }
  const jiti = createJiti(import.meta.url, { moduleCache: false, fsCache: false });
  return jiti.import(file);
}

// Read package defaults once per Node module instance. Site edits stay uncached.
/** @type {typeof import('../project/defaults.ts')} */
export const { defaultThemeConfig: defaults, diagnosticRequestLimit } =
  await loadProjectModule('../project/defaults.ts');

export async function loadProjectLocales(root) {
  return (await loadPublishingConfig(root)).locales;
}
export async function loadPublishingConfig(root) {
  const configPath = path.join(root, 'src/site.config.ts');
  try {
    // Transform dependency TS too: native Node stripping rejects TS in node_modules.
    const mod = await loadProjectModule(configPath);
    const config = mod.THEME_CONFIG?.i18n;
    if (!config?.locales) {
      throw new Error('THEME_CONFIG.i18n.locales is missing.');
    }
    const locales = enabledLocales(config);
    if (!locales.length) {
      throw new Error('No enabled locales found.');
    }
    for (const locale of locales) {
      if (typeof locale !== 'string' || !/^[a-z]{2,3}(?:-[a-z0-9]+)?$/i.test(locale)) {
        throw new Error(`Invalid locale "${locale}".`);
      }
    }
    return { locales, languages: config.locales };
  } catch (error) {
    throw new Error(
      `Cannot load locales from ${configPath}: ${error.message}\nFix the config or explicitly use --locales en,fr.`,
      { cause: error }
    );
  }
}
