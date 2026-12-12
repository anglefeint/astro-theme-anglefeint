import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import dataMenu from '../data/menu.json';

// Archive content remains in the referenced Markdown/JSON directories.
export const dlData = {
  enabled: true,
  defaultTopic: 'evolution-of-intelligence',
  content: {
    records: './src/content/dl-data',
    atlas: './src/content/dl-atlas',
    knowledge: './src/content/dl-knowledge',
  },
  menu: dataMenu,
} satisfies NonNullable<ThemeConfigInput['theme']>['dlData'];
