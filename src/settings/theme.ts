import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import { music } from './music';
import { dlData } from './dl-data';

// Feature switches and shared presentation. Omitted fields use package defaults.
export const theme = {
  search: { enabled: true, sources: { articles: true, fragments: true, dlData: true } },
  homeLatestCount: 8,
  blogPageSize: 12,
  sharing: { platforms: ['x', 'telegram', 'email'] },
  fragments: { enabled: true, comments: { enabled: true } },
  comments: {
    enabled: true,
    repo: 'anglefeint/astro-theme-anglefeint',
    repoId: 'R_kgDORRyzkg',
    category: 'Comments',
    categoryId: 'DIC_kwDORRyzks4C3pRw',
    theme: 'catppuccin_macchiato',
  },
  home: { showInitialize: true, showFollow: true, showTrace: true },
  footer: {
    links: [
      { label: 'Open Source', href: 'https://github.com/anglefeint/astro-theme-anglefeint' },
      { label: 'View on GitHub', href: 'https://github.com/anglefeint/astro-theme-anglefeint' },
    ],
  },
  music,
  dlData,
} satisfies NonNullable<ThemeConfigInput['theme']>;
