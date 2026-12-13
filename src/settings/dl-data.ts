import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import intelligence from './dl-data/intelligence.json';
import cypherpunk from './dl-data/cypherpunk.json';
import cyberpunk from './dl-data/cyberpunk.json';
import residentEvil from './dl-data/resident-evil.json';
import espionage from './dl-data/communist-espionage.json';
import unlisted from '../data/unlisted.json';

export const dlData = {
  enabled: true,
  topics: [intelligence, cypherpunk, cyberpunk, residentEvil, espionage],
  // Preserve retired demo URLs and links across collections.
  unlisted,
} satisfies NonNullable<ThemeConfigInput['theme']>['dlData'];
