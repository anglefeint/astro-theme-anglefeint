import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';

// Override individual icons or stops here. Localized copy lives in locales/*.ts.
export const help = {
  stations: {
    home: { dwellSeconds: 5 },
    article: { dwellSeconds: 8 },
    decoder: { dwellSeconds: 8 },
    data: { dwellSeconds: 10 },
    about: { dwellSeconds: 15 },
  },
} satisfies ThemeConfigInput['help'];
