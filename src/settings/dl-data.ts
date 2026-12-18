import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import intelligence from '../../packages/theme/src/scaffold/data/intelligence.json';
import cypherpunk from '../../packages/theme/src/scaffold/data/cypherpunk.json';
import cyberpunk from '../../packages/theme/src/scaffold/data/cyberpunk.json';
import residentEvil from './dl-data/resident-evil.json';
import espionage from '../../packages/theme/src/scaffold/data/communist-espionage.json';

export const dlData = {
  topics: [intelligence, cypherpunk, cyberpunk, residentEvil, espionage],
} satisfies NonNullable<ThemeConfigInput['theme']>['dlData'];
