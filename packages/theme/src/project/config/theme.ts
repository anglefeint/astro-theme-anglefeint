// Package-owned project configuration.

import { fragmentSettings } from '@anglefeint/astro-theme/utils/fragments';
import { validateComments } from '@anglefeint/astro-theme/utils/comments';
import { normalizeMusic } from '@anglefeint/astro-theme/utils/music';
import { THEME_CONFIG } from '@anglefeint/user-config';

const { theme } = THEME_CONFIG;
validateComments(theme.comments);

export const THEME = {
  ...theme,
  fragments: fragmentSettings(theme.fragments),
  music: normalizeMusic(theme.music),
};
