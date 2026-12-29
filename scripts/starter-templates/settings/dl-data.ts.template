import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import intelligence from '@anglefeint/astro-theme/data/intelligence.json';
import cypherpunk from '@anglefeint/astro-theme/data/cypherpunk.json';
import cyberpunk from '@anglefeint/astro-theme/data/cyberpunk.json';
import espionage from '@anglefeint/astro-theme/data/communist-espionage.json';

// By default, the first topic with records opens. Remove both an import and its array entry to retire it.
export const dlData = {
  topics: [intelligence, cypherpunk, cyberpunk, espionage],
} satisfies NonNullable<ThemeConfigInput['theme']>['dlData'];
