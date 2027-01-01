import type { icons } from '../components/night-express/icons';
import type { SharePlatform } from './defaults.ts';
import type { MachineReadableSupplement } from '../machine-readable.mjs';
export type { MachineReadableSupplement };
import type { DeepPartial } from '../utils/merge';
import type { Messages } from '../i18n/messages';

export type LocaleCode = string;

import type { SocialLink } from '../utils/social-icons';
export type { SocialLink };

export interface AboutConfig {
  metaLine: string;
  sections: {
    who: string;
    what: string;
    ethos: string[];
    now: string;
    contactLead: string;
    signature: string;
  };
  contact: {
    email: string;
    githubUrl: string;
    githubLabel: string;
  };
  sidebar: {
    dlData: string;
    ai: string;
    decryptor: string;
    allScripts: string;
  };
  scriptsPath: string;
  labels: {
    modalOutput: string;
    modalClose: string;
    responseOutput: string;
    contactEmailLead: string;
    contactConnectLead: string;
    backToTop: string;
    quickAccess: string;
    contactEmailLabel: string;
  };
  modals: {
    ai: {
      title: string;
      lines: string[];
    };
    decryptor: {
      title: string;
    };
    keyboard: {
      statsLabel: string;
      typedPrefix: string;
      typedSuffix: string;
    };
    allScripts: {
      title: string;
    };
  };
  effects: {
    scrollToasts: {
      p30: string;
      p60: string;
      p90: string;
    };
  };
}

/** Recursive navigation references canonical works; it never embeds record content. */
export interface DataMenuNode {
  id: string;
  title?: string;
  translations?: Record<string, string>;
  sectionId?: string;
  recordId?: string;
  children?: DataMenuNode[];
}

export interface DataTerminalConfig {
  /** Ordered, self-contained JSON topics. */
  topics: Array<{ id: string; title: string; records: object[]; children?: DataMenuNode[] }>;
  enabled: boolean;
  /** Atlas topic ID, not its translated title. An empty string selects the first topic with records. */
  defaultTopic: string;
}

export type HelpIcon = keyof typeof icons | { path: string; viewBox?: string };
export type HelpStation =
  'home' | 'blog' | 'article' | 'fragments' | 'decoder' | 'data' | 'about' | 'ai';
export interface HelpFeature {
  icon: HelpIcon;
  title: string;
  description: string;
  href?: string;
}
export interface HelpStationConfig {
  dwellSeconds?: number;
  name?: string;
  order?: string[];
  features?: Record<string, Partial<HelpFeature>>;
  extra?: Record<string, HelpFeature>;
}

export interface ThemeConfig {
  help: {
    dwellSeconds: number;
    stations: Partial<Record<HelpStation, HelpStationConfig>>;
    controls: { cruise?: HelpIcon; speed?: HelpIcon } & Record<
      | 'external'
      | 'train'
      | 'express'
      | 'local'
      | 'fullscreen'
      | 'exit'
      | 'play'
      | 'pause'
      | 'replay'
      | 'music'
      | 'volume'
      | 'muted'
      | 'prev'
      | 'next'
      | 'queue',
      HelpIcon
    >;
  };
  aiReadableContent?: MachineReadableSupplement;
  analytics: { googleAnalyticsId: string };
  site: {
    /** Default sharing image: public-root path or HTTPS URL; blank uses the theme artwork. */
    ogImage?: string;
    hosting: { utf8: boolean };
    aiDiagnostics: { samplePerLocale: number; timeoutMs: number; maxRequests?: number };
    webMcp: { enabled: boolean };
    ard: { enabled: boolean };
    title: string;
    description: string;
    url: string;
    author: string;
    tagline: string;
  };
  theme: {
    home: { showInitialize: boolean; showFollow: boolean; showTrace: boolean };
    math: { enabled: boolean };
    footer: { showCredits: boolean; links: { label: string; href: string }[] };
    music: { enabled: boolean; tracks: { title: string; artist?: string; src: string }[] };
    blogPageSize: number;
    homeLatestCount: number;
    /** Contact navigation icon: blank uses the bundled A; false hides it; string sets an image URL. */
    contactIcon: string | false;
    enableAboutPage: boolean;
    enableHelpPage: boolean;
    enableDecoderPage: boolean;
    dlData: DataTerminalConfig;
    fragments: { enabled: boolean; pageSize: number; comments: { enabled: boolean } };
    tags: { enabled: boolean };
    socialImage: { enabled: boolean };
    /** Native-share fallback destinations, in display order; at least one is required. */
    sharing: { platforms: SharePlatform[] };
    toc: {
      enabled: boolean;
    };
    search: {
      enabled: boolean;
      sources: { articles: boolean; fragments: boolean; dlData: boolean };
    };
    pagination: {
      windowSize: number;
      showJumpThreshold: number;
      jump: {
        enabled: boolean;
        enterToGo: boolean;
      };
      style: {
        enabled: boolean;
        mode: 'random' | 'sequential' | 'fixed';
        variants: number;
        fixedVariant: number;
      };
    };
    effects: {
      enableRedQueen: boolean;
    };
    comments: {
      /** Opt in to one discussion per locale-independent article slug. */
      shareAcrossLocales: boolean;
      enabled: boolean;
      repo: string;
      repoId: string;
      category: string;
      categoryId: string;
      mapping: 'pathname' | 'url' | 'title' | 'og:title' | 'specific' | 'number';
      term: string;
      number: string;
      strict: '0' | '1';
      reactionsEnabled: '0' | '1';
      emitMetadata: '0' | '1';
      inputPosition: 'top' | 'bottom';
      theme: string;
      lang: string;
      loading: 'lazy' | 'eager';
      crossorigin: 'anonymous' | 'use-credentials';
    };
  };
  i18n: ThemeI18nConfig;
  social: {
    links: SocialLink[];
  };
}

/** User-owned overrides, before package defaults are applied. */
export type ThemeConfigInput = DeepPartial<ThemeConfig>;
export type LocaleConfigInput = DeepPartial<LocaleConfig>;

export interface LocaleMetaConfig {
  label: string;
  hreflang?: string;
  ogLocale?: string;
  giscus?: string;
  enabled?: boolean;
  fallback?: LocaleCode[];
}

export interface LocaleSiteConfig {
  homeTitle?: string;
  hero?: string;
}

export interface LocaleConfig {
  aiReadableContent?: MachineReadableSupplement;
  meta: LocaleMetaConfig;
  site?: LocaleSiteConfig;
  about?: DeepPartial<AboutConfig>;
  messages?: DeepPartial<Messages>;
}

export interface ThemeI18nConfig {
  defaultLocale: LocaleCode;
  locales: Record<string, LocaleConfig>;
  routing: {
    defaultLocalePrefix: 'never' | 'always';
  };
}

export interface NormalizedLocaleConfig {
  code: LocaleCode;
  meta: {
    label: string;
    hreflang: string;
    ogLocale?: string;
    giscus?: string;
    enabled: boolean;
    fallback: LocaleCode[];
  };
  site: {
    homeTitle?: string;
    hero?: string;
  };
  about?: DeepPartial<AboutConfig>;
  messages?: DeepPartial<Messages>;
}

export interface NormalizedThemeI18nConfig {
  defaultLocale: LocaleCode;
  locales: Record<string, NormalizedLocaleConfig>;
  routing: ThemeI18nConfig['routing'];
}
