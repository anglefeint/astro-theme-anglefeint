import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Uncomment and edit the site details below. PUBLIC_SITE_* environment values may override it.
export const site = {
  // Independent static-build features for public content only.
  webMcp: { enabled: true },
  ard: { enabled: true },
  // title: 'My personal blog',
  // author: 'Ada',
  // url: 'https://blog.example.org',
  // description: 'Notes about my work.',
} satisfies NonNullable<ThemeConfigInput['site']>;

export const analytics = {
  // googleAnalyticsId: 'G-XXXXXXXXXX',
} satisfies NonNullable<ThemeConfigInput['analytics']>;
