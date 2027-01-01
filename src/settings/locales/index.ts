import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import en from './en.json';
import ja from './ja.json';
import ko from './ko.json';
import es from './es.json';
import ptBr from './pt-br.json';
import de from './de.json';
import ru from './ru.json';
import zhHant from './zh-hant.json';

// Only registered languages get routes. Keep the default in the list.
export const i18n = {
  defaultLocale: 'en',
  locales: { en, ja, ko, es, 'pt-br': ptBr, de, ru, 'zh-hant': zhHant },
} satisfies NonNullable<ThemeConfigInput['i18n']>;
