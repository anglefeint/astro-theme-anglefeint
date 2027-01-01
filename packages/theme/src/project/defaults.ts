import { normalizeDataTerminal } from './dl-data.mjs';
import { catalog } from '../i18n/catalog.mjs';
import { localeEntries } from './i18n/home.mjs';
import { deepMerge } from '../utils/merge.ts';
import type { ThemeConfig, ThemeConfigInput, AboutConfig } from './schema.ts';
import { validateBlogPageSize } from '../utils/blog-pagination.ts';

const SHARE_PLATFORMS = ['x', 'telegram', 'email'] as const;
export type SharePlatform = (typeof SHARE_PLATFORMS)[number];

export const DEFAULT_ABOUT_CONFIG: AboutConfig = catalog.en.about;

export const diagnosticRequestLimit = { sample: 150, full: 3000 } as const;

export const defaultThemeConfig: ThemeConfig = {
  help: {
    dwellSeconds: 6,
    stations: {},
    controls: {
      external: 'external',
      train: 'maglev',
      express: 'express',
      local: 'local',
      fullscreen: 'fullscreen',
      exit: 'exit',
      play: 'play',
      pause: 'pause',
      replay: 'replay',
      music: 'music',
      volume: 'volume',
      muted: 'muted',
      prev: 'prev',
      next: 'next',
      queue: 'queue',
    },
  },
  analytics: { googleAnalyticsId: '' },
  site: {
    ogImage: '',
    hosting: { utf8: true },
    aiDiagnostics: { timeoutMs: 10000, samplePerLocale: 1 },
    webMcp: { enabled: false },
    ard: { enabled: false },
    title: 'My Blog',
    description:
      'Cinematic web interfaces, AI-era engineering notes, and system architecture essays.',
    url: 'https://example.com',
    author: 'Your Name',
    tagline: '',
  },
  theme: {
    home: { showInitialize: true, showFollow: true, showTrace: true },
    footer: { showCredits: true, links: [] },
    music: { enabled: false, tracks: [] },
    blogPageSize: 10,
    homeLatestCount: 3,
    contactIcon: '',
    enableAboutPage: true,
    enableHelpPage: true,
    enableDecoderPage: true,
    dlData: { enabled: true, defaultTopic: '', topics: [] },
    fragments: { enabled: false, pageSize: 20, comments: { enabled: false } },
    tags: { enabled: true },
    math: { enabled: true },
    toc: { enabled: true },
    search: {
      enabled: true,
      sources: { articles: true, fragments: true, dlData: true },
    },
    socialImage: { enabled: true },
    sharing: { platforms: [...SHARE_PLATFORMS] },
    pagination: {
      windowSize: 7,
      showJumpThreshold: 12,
      jump: {
        enabled: true,
        enterToGo: true,
      },
      style: {
        enabled: true,
        mode: 'random',
        variants: 9,
        fixedVariant: 1,
      },
    },
    effects: {
      enableRedQueen: true,
    },
    comments: {
      shareAcrossLocales: false,
      enabled: false,
      repo: '',
      repoId: '',
      category: '',
      categoryId: '',
      mapping: 'pathname',
      term: '',
      number: '',
      strict: '0',
      reactionsEnabled: '1',
      emitMetadata: '0',
      inputPosition: 'bottom',
      theme: 'dark',
      lang: 'en',
      loading: 'lazy',
      crossorigin: 'anonymous',
    },
  },
  i18n: {
    defaultLocale: 'en',
    locales: { en: catalog.en },
    routing: {
      defaultLocalePrefix: 'always',
    },
  },
  social: {
    links: [],
  },
};

function normalizeSharePlatforms(value: unknown): SharePlatform[] {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.some((platform) => !SHARE_PLATFORMS.includes(platform)) ||
    new Set(value).size !== value.length
  ) {
    throw new Error(
      'theme.sharing.platforms must be a non-empty array of unique x, telegram or email values.'
    );
  }
  return [...value];
}

export function defineThemeConfig(config: ThemeConfigInput): ThemeConfig {
  const { locales, ...options } = config.i18n ?? {};
  const merged = deepMerge(structuredClone(defaultThemeConfig), { ...config, i18n: options });
  if (locales) {
    merged.i18n.locales = Object.fromEntries(
      Object.entries(locales).map(([code, overrides]) => {
        const resource = catalog[code as keyof typeof catalog];
        const base: ThemeConfig['i18n']['locales'][string] = resource
          ? structuredClone(resource)
          : { meta: { label: code } };
        return [code, deepMerge(base, overrides ?? {})];
      })
    );
  }
  localeEntries(merged.i18n);
  for (const key of ['webMcp', 'ard'] as const) {
    if (typeof merged.site[key]?.enabled !== 'boolean')
      throw new Error(`site.${key}.enabled must be a boolean`);
  }
  if (typeof merged.site.hosting?.utf8 !== 'boolean')
    throw new Error('site.hosting.utf8 must be a boolean');
  validateBlogPageSize(merged.theme.blogPageSize);
  merged.theme = {
    ...merged.theme,
    sharing: { platforms: normalizeSharePlatforms(merged.theme.sharing.platforms) },
    dlData: normalizeDataTerminal(merged.theme.dlData),
  };
  return merged;
}
