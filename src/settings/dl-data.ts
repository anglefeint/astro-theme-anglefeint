import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import intelligence from '@anglefeint/astro-theme/data/intelligence.json';
import cypherpunk from '@anglefeint/astro-theme/data/cypherpunk.json';
import cyberpunk from '@anglefeint/astro-theme/data/cyberpunk.json';
import residentEvil from './dl-data/resident-evil.json';
import espionage from '@anglefeint/astro-theme/data/communist-espionage.json';

export const dlData = {
  topics: [intelligence, cypherpunk, cyberpunk, residentEvil, espionage],
} satisfies NonNullable<ThemeConfigInput['theme']>['dlData'];
