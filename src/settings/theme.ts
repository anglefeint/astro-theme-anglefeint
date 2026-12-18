import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import { music } from './music';
import { dlData } from './dl-data';

// Feature switches and shared presentation. Omitted settings use package defaults.
export const theme = {
  // Add only the overrides you want to keep across upgrades.
  // For example, add fragments: { enabled: true } to publish short notes.
  music,
  dlData,
} satisfies NonNullable<ThemeConfigInput['theme']>;
