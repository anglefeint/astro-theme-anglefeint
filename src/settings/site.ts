import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Start here: replace the website identity. PUBLIC_SITE_* environment values may override it.
export const site = {
  // Independent static-build features for public content only.
  webMcp: { enabled: true },
  ard: { enabled: true },
  title: 'My Blog',
  author: 'Your Name',
  url: 'https://example.com',
  description:
    'Cinematic web interfaces, AI-era engineering notes, and system architecture essays.',
} satisfies NonNullable<ThemeConfigInput['site']>;

export const analytics = { googleAnalyticsId: '' } satisfies NonNullable<
  ThemeConfigInput['analytics']
>;
