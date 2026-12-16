import type { SharePlatform } from '../utils/share-platforms.ts';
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
    help: string;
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
    /** @deprecated Accepted for compatibility; DL Data now uses an independent page. */
    dlData: {
      title: string;
      subtitle: string;
    };
    ai: {
      title: string;
      lines: string[];
    };
    decryptor: {
      title: string;
      header: string;
      keysLabel: string;
      currentPassphraseLabel: string;
      masterKeyLabel: string;
      transientKeyLabel: string;
    };
    help: {
      title: string;
      statsLabel: string;
      typedPrefix: string;
      typedSuffix: string;
    };
    allScripts: {
      title: string;
    };
  };
  effects: {
    backgroundLines: string[];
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
  topicId?: string;
  sectionId?: string;
  recordId?: string;
  children?: DataMenuNode[];
}

export interface DataTerminalConfig {
  /** Ordered, self-contained JSON collections. Omit to use legacy content paths. */
  topics?: Array<{ id: string; title: string; records: object[]; children?: DataMenuNode[] }>;
  /** Optional compatibility data for retired permalinks. */
  unlisted?: {
    records: object[];
    entities: object[];
    relations: object[];
    related: Record<string, string[]>;
  };
  enabled: boolean;
  /** Atlas topic ID, not its translated title. Empty selects the first topic. */
  defaultTopic: string;
  content: { records: string; atlas: string; knowledge: string };
  /** Empty uses Atlas topics/sections. Import a personal JSON file to customize. */
  menu: DataMenuNode[];
}

export interface ThemeConfig {
  aiReadableContent?: MachineReadableSupplement;
  analytics: { googleAnalyticsId: string };
  site: {
    /** Default sharing image: public-root path or HTTPS URL; blank uses the theme artwork. */
    ogImage?: string;
    hosting?: { utf8?: boolean };
    aiDiagnostics?: { samplePerLocale?: number; timeoutMs?: number; maxRequests?: number };
    webMcp?: { enabled: boolean };
    ard?: { enabled: boolean };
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
    contactIcon?: string | false;
    enableAboutPage: boolean;
    enableDecoderPage: boolean;
    dlData: DataTerminalConfig;
    fragments?: { enabled?: boolean; pageSize?: number; comments?: { enabled?: boolean } };
    tags: { enabled: boolean };
    socialImage: { enabled: boolean };
    /** Native-share fallback destinations, in display order; at least one is required. */
    sharing?: { platforms: SharePlatform[] };
    toc: {
      enabled: boolean;
    };
    search: {
      enabled: boolean;
      sources?: { articles?: boolean; fragments?: boolean; dlData?: boolean };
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
      shareAcrossLocales?: boolean;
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
