/**
 * Single user-facing config entry for Anglefeint.
 * User configuration stays here; defaults, types and runtime belong to the theme package.
 */
import { defineThemeConfig } from '@anglefeint/astro-theme/config';

export type {
  AboutConfig,
  LocaleCode,
  LocaleConfig,
  LocaleMetaConfig,
  LocaleSiteConfig,
  MachineReadableSupplement,
  NormalizedLocaleConfig,
  NormalizedThemeI18nConfig,
  SocialLink,
  ThemeConfig,
  ThemeI18nConfig,
} from '@anglefeint/astro-theme/config';
export { DEFAULT_ABOUT_CONFIG, defineThemeConfig } from '@anglefeint/astro-theme/config';
export { normalizeI18nConfig } from '@anglefeint/astro-theme/config';

/**
 * Edit this object only.
 * Omitted fields safely fall back to theme defaults.
 */
// Optional export context: aiReadableContent: { notes: 'Your Markdown policy.', links: [] }.
// Locale overrides: i18n.locales.<code>.aiReadableContent; empty values hide each field.
export const THEME_CONFIG = defineThemeConfig({
  analytics: { googleAnalyticsId: '' }, // Optional GA4 Measurement ID (G-...).
  // Contact menu icon: blank uses the A logo; false hides it; a public image path replaces it.
  // theme: { contactIcon: '/icons/contact.svg' },
  // Markdown/MDX math is enabled globally. Disable with theme: { math: { enabled: false } }.
  // Hide theme and Astro credits; copyright and custom site.tagline remain.
  // theme: { footer: { showCredits: false } },
  // Optional music: put your audio in public/music/, then enable a playlist.
  // theme: { music: { enabled: true, tracks: [{ title: 'My Song', src: '/music/my-song.mp3' }] } },
  // Fragments and popup comments are off by default; see User Guide 5.
  // theme: { fragments: { enabled: true, comments: { enabled: false } } },
  // Giscus comments/sharing are off by default; see User Guide 4 for complete setup.
  // Sharing requires specific mapping, empty term/number and strict: '1'.
  // Article contents are enabled by default. Per-post `toc: true/false` overrides this.
  // theme: { toc: { enabled: false } },
  // Home click passage: theme: { effects: { enableHomePassage: false } }
  // Tag browsing: theme: { tags: { enabled: false } }
  // Automatic article share images: theme: { socialImage: { enabled: false } }
  // Per-post `ogImage` always takes priority and does not change the hero image.
  // Search is enabled by default; builds generate its index automatically.
  // Decoder tribute/cards: i18n.locales.<code>.messages.decoderPage.readings.
  // Omit for localized defaults. tribute: '' hides the text; links: [] hides the cards.
  // The 16 default URLs include Anglefeint UTM attribution; custom href values are used unchanged.
  // links replaces the whole list; title/href required, author/year/cover optional.
  // Built-in covers: privacy-code, cryptographic-autonomy, cyberspace-freedom, virtual-communities, cypherpunk-archive, satoshi-institute, bitcoin, tor-project, signal, telegram, monero, gnupg, satoshi-freedom, smart-contracts, security-without-identification, b-money.
  // Or use '/images/my-cover.webp' from public/images/ or an HTTPS image URL.
  // i18n: { locales: { en: { messages: { decoderPage: { readings: {
  //   tribute: 'Ideas and code in service of privacy and freedom.',
  //   links: [{ title: 'My reading', href: 'https://example.com/', cover: 'privacy-code' }],
  // } } } } } },
  // To disable: theme: { search: { enabled: false } }
  // Example:
  // Language menu names use i18n.locales.<code>.meta.label.
  // Chinese defaults to 简体中文. To customize only its display name:
  // i18n: { locales: { zh: { meta: { label: '中文' } } } },
  // i18n: {
  //   defaultLocale: 'en',
  //   locales: {
  //     en: {
  //       meta: { label: 'English', hreflang: 'en', ogLocale: 'en_US' },
  //       site: { hero: 'Your localized hero copy.' },
  //       about: { metaLine: '$ profile booted | mode: builder' },
  //       messages: { nav: { home: 'Home' } },
  //     },
  //   },
  // },
});
