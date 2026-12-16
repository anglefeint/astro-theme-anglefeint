import mdx from '@astrojs/mdx';
import path from 'node:path';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import search from './search.mjs';
import socialImage from './social-image.mjs';
import machineReadable from './machine-readable.mjs';
import sitemap from './sitemap.mjs';
import blogCovers from './covers/integration.mjs';
import { resolveSiteUrl } from './project/site-url.mjs';
import { loadEnv } from 'vite';

export const STANDARD_ROUTES = [
  ['/', 'index.astro'],
  ['/robots.txt', 'robots.txt.ts'],
  ['/[lang]/', '[lang]/index.astro'],
  ['/[lang]/about', '[lang]/about.astro'],
  ['/[lang]/dldata/[...record]', '[lang]/dldata/[...record].astro'],
  ['/[lang]/decoder', '[lang]/decoder.astro'],
  ['/[lang]/blog/[...page]', '[lang]/blog/[...page].astro'],
  ['/[lang]/blog/[...slug]', '[lang]/blog/[...slug].astro'],
  ['/[lang]/tags', '[lang]/tags/index.astro'],
  ['/[lang]/tags/[tag]/[...page]', '[lang]/tags/[tag]/[...page].astro'],
  ['/[lang]/rss.xml', '[lang]/rss.xml.ts'],
  ['/[lang]/terminal/[id].json', '[lang]/terminal/[id].json.ts'],
];

export { TERMINAL_HEADER_RULE, writeTerminalHeaders } from './hosting/index.mjs';

/**
 * The stable starter boundary: content/configuration stay in the project;
 * standard pages, defaults, adapters and build features ship together.
 * @param {import('./project/schema.ts').ThemeConfig} themeConfig
 * @returns {import('astro').AstroIntegration[]}
 */
export default function anglefeint(themeConfig) {
  if (!themeConfig?.site || !themeConfig?.i18n) {
    throw new Error('[anglefeint] Pass THEME_CONFIG from src/site.config.ts to anglefeint().');
  }
  const defaultLocale = themeConfig.i18n.defaultLocale;
  const prefixMode = themeConfig.i18n.routing.defaultLocalePrefix;

  const project = {
    siteContext: { title: themeConfig.site.title, description: themeConfig.site.description },
  };
  return [
    projectIntegration(themeConfig, project),
    mdx(),
    blogCovers({
      mathEnabled: themeConfig.theme.math.enabled,
      fragmentsEnabled: themeConfig.theme.fragments?.enabled ?? false,
    }),
    socialImage(),
    contentExports(themeConfig, project),
    search({ enabled: themeConfig.theme.search.enabled }),
    sitemap({
      filter(page) {
        const pathname = new URL(page).pathname;
        if (/\/fragments\/(?:index\/[a-f0-9]{16}|preview\/\d+)\.json$/.test(pathname)) {
          return false;
        }
        return prefixMode === 'always'
          ? pathname !== '/'
          : pathname !== `/${defaultLocale}/` && pathname !== `/${defaultLocale}`;
      },
    }),
  ];
}

// Match route URLs, not just one copied .astro filename. Markdown pages, index
// aliases and concrete locale folders must receive the same preservation guard.
export async function assertNoReservedRoutes(srcDir, locales = [], routes = STANDARD_ROUTES) {
  const pages = fileURLToPath(new URL('pages/', srcDir));
  let entries;
  try {
    entries = await readdir(pages, { recursive: true, withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') {
      return;
    }
    throw error;
  }

  const patterns = routes.map(([route]) => routePattern(route, locales));
  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }
    const filename = path.join(entry.parentPath, entry.name);
    const relative = path.relative(pages, filename).replaceAll('\\', '/');
    if (relative.split('/').some((segment) => /^[_.]/.test(segment))) {
      continue;
    }
    if (!/\.(?:astro|md|mdx|html|js|ts)$/.test(relative)) {
      continue;
    }
    const route =
      '/' + relative.replace(/\.(?:astro|md|mdx|html|js|ts)$/, '').replace(/(?:^|\/)index$/, '');
    if (patterns.some((pattern) => pattern.test(route))) {
      throw new Error(
        `[anglefeint] Reserved standard route exists: ${filename}. Create the new starter and migrate content/configuration, or move your custom page to another URL; do not combine copied routes with injected routes.`
      );
    }
  }
}

function source(relative) {
  return fileURLToPath(new URL(relative, import.meta.url));
}

function projectIntegration(themeConfig, project) {
  const routes = themeConfig.theme.fragments?.enabled
    ? [
        ...STANDARD_ROUTES,
        ['/[lang]/fragments/[...page]', '[lang]/fragments/[...page].astro'],
        ['/[lang]/fragments/index/[revision].json', '[lang]/fragments/index/[revision].json.ts'],
        ['/[lang]/fragments/preview/[page].json', '[lang]/fragments/preview/[page].json.ts'],
      ]
    : STANDARD_ROUTES;

  return {
    name: 'anglefeint-project',
    hooks: {
      'astro:config:setup': async ({ config, updateConfig, injectRoute }) => {
        const configFile = fileURLToPath(new URL('site.config.ts', config.srcDir));

        project.siteContext = resolveContext(themeConfig.site, config.root);
        await assertNoReservedRoutes(config.srcDir, enabledLocales(themeConfig.i18n), routes);
        updateConfig({
          compressHTML: true,
          site: resolveSiteUrl(themeConfig.site.url, fileURLToPath(config.root)),
          vite: {
            resolve: {
              alias: {
                '@anglefeint/user-config': configFile,
                '@anglefeint/site-config': source('./project/config'),
                '@anglefeint/site-i18n': source('./project/i18n'),
                '@anglefeint/theme-default-i18n': source('./i18n/messages.ts'),
              },
            },
          },
        });
        for (const [pattern, relative] of routes) {
          injectRoute({ pattern, entrypoint: source(`./routes/${relative}`), prerender: true });
        }
      },
      'astro:config:done': ({ injectTypes }) => {
        injectTypes({
          filename: 'env.d.ts',
          content: '/// <reference types="@anglefeint/astro-theme/env" />',
        });
      },
    },
  };
}

function resolveContext(site, root) {
  const modeArg = process.argv.find((arg) => arg.startsWith('--mode='))?.slice(7);
  const modeIndex = process.argv.indexOf('--mode');
  const mode =
    modeArg ??
    (modeIndex >= 0 ? process.argv[modeIndex + 1] : undefined) ??
    (process.argv.includes('dev') ? 'development' : 'production');
  const env = loadEnv(mode, fileURLToPath(root), 'PUBLIC_');
  return {
    title: env.PUBLIC_SITE_TITLE ?? site.title,
    description: env.PUBLIC_SITE_DESCRIPTION ?? site.description,
  };
}

function enabledLocales({ defaultLocale, locales }) {
  return Object.entries(locales)
    .filter(([locale, value]) => locale === defaultLocale || value.meta.enabled !== false)
    .map(([locale]) => locale);
}

function contentExports(themeConfig, project) {
  let machine;
  return {
    name: 'anglefeint-content-exports',
    hooks: {
      'astro:config:done': (context) => {
        machine = machineReadable({
          ...project.siteContext,
          hosting: { site: true, utf8: themeConfig.site.hosting?.utf8 },
          agents: {
            webMcp: themeConfig.site.webMcp?.enabled === true,
            ard: themeConfig.site.ard?.enabled === true,
            dlData: themeConfig.theme.dlData?.enabled === true,
            fragments: themeConfig.theme.fragments?.enabled === true,
            search: themeConfig.theme.search.enabled,
            defaultLocale: themeConfig.i18n.defaultLocale,

            locales: enabledLocales(themeConfig.i18n),
          },
          aiReadableContent: themeConfig.aiReadableContent,
          locales: themeConfig.i18n.locales,
        });
        machine.hooks['astro:config:done'](context);
      },
      'astro:build:done': (context) => machine.hooks['astro:build:done'](context),
    },
  };
}

function routePattern(route, locales) {
  const segments = route.split('/').filter(Boolean);
  const pattern = segments.map((segment) => routeSegment(segment, locales)).join('');
  return new RegExp('^' + pattern + '/?$');
}

function routeSegment(segment, locales) {
  if (segment === '[lang]') {
    const alternatives = locales.map((locale) => '|' + escapePattern(locale)).join('');
    return '/(?:\\[[^/]+\\]' + alternatives + ')';
  }
  if (/^\[\.\.\..+\]$/.test(segment)) {
    return '(?:/.*)?';
  }
  const parts = segment.split(/(\[[^\]]+\])/);
  return (
    '/' + parts.map((part) => (/^\[.+\]$/.test(part) ? '[^/]+' : escapePattern(part))).join('')
  );
}

function escapePattern(part) {
  return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
