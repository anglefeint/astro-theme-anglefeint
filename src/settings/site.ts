import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Website identity and SEO. Deployment PUBLIC_SITE_* variables may override these values.
export const site = {
  // Independent static-build features for public content only.
  webMcp: { enabled: true },
  ard: { enabled: true },
  title: 'Anglefeint',
  author: 'Anglefeint',
  url: 'https://demo.anglefeint.com',
  description:
    'A lightweight Astro theme with four cinematic atmospheres: Matrix, Cyberpunk, Hacker and AI.',
  tagline: '',
} satisfies NonNullable<ThemeConfigInput['site']>;

export const analytics = { googleAnalyticsId: '' } satisfies NonNullable<
  ThemeConfigInput['analytics']
>;
