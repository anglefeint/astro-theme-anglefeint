import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import cypherpunk from './dl-data/cypherpunk.json';
import cyberpunk from './dl-data/cyberpunk.json';
import espionage from './dl-data/communist-espionage.json';

// The first topic opens by default. Remove both an import and its array entry to retire it.
export const dlData = {
  enabled: true,
  topics: [cypherpunk, cyberpunk, espionage],
} satisfies NonNullable<ThemeConfigInput['theme']>['dlData'];
