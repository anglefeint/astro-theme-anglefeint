import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import { music } from './music';
import { dlData } from './dl-data';

// Feature switches and shared presentation. Omitted settings use package defaults.
export const theme = {
  enableAboutPage: true,
  enableDecoderPage: true,
  search: { enabled: true, sources: { articles: true, fragments: true, dlData: true } },
  tags: { enabled: true },
  toc: { enabled: true },
  math: { enabled: true },
  socialImage: { enabled: true },
  // Change links here to add footer links; showCredits:false hides theme/Astro credits.
  footer: { showCredits: true, links: [] },
  fragments: { enabled: false, comments: { enabled: false } },
  // Giscus is optional; add its repository/category settings when enabling it.
  comments: { enabled: false },
  music,
  dlData,
} satisfies NonNullable<ThemeConfigInput['theme']>;
