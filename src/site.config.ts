/** Unified configuration entry. Edit the matching file in src/settings/. */
import { defineThemeConfig } from '@anglefeint/astro-theme/config';
import { site, analytics } from './settings/site';
import { theme } from './settings/theme';
import { social } from './settings/social';
import { i18n } from './settings/locales';

export type {
  AboutConfig,
  DataMenuNode,
  DataTerminalConfig,
  LocaleCode,
  LocaleConfig,
  LocaleMetaConfig,
  LocaleSiteConfig,
  MachineReadableSupplement,
  NormalizedLocaleConfig,
  NormalizedThemeI18nConfig,
  SocialLink,
  ThemeConfig,
  ThemeConfigInput,
  LocaleConfigInput,
  ThemeI18nConfig,
} from '@anglefeint/astro-theme/config';
export { DEFAULT_ABOUT_CONFIG, defineThemeConfig } from '@anglefeint/astro-theme/config';
export { normalizeI18nConfig } from '@anglefeint/astro-theme/config';

// Resolve defaults once. Legacy inline configuration is still supported here.
export const THEME_CONFIG = defineThemeConfig({ site, analytics, theme, social, i18n });
