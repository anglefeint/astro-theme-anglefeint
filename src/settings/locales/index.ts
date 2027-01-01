import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import { ptBr } from './pt-br';
import { de } from './de';
import { ru } from './ru';
import { zhHant } from './zh-hant';
import { en } from './en';
import { ja } from './ja';
import { ko } from './ko';
import { es } from './es';

// Registration order is the language menu order.
export const i18n = {
  defaultLocale: 'en',
  locales: { en, ja, ko, es, 'pt-br': ptBr, de, ru, 'zh-hant': zhHant },
} satisfies NonNullable<ThemeConfigInput['i18n']>;
