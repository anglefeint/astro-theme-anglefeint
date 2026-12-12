import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import { ptBr } from './pt-br';
import { de } from './de';
import { ru } from './ru';
import { zhHant } from './zh-hant';
import { en } from './en';
import { zh } from './zh';
import { ja } from './ja';
import { ko } from './ko';
import { es } from './es';

// Keep explicit imports: adding a file alone does not enable a language.
// The existing package defaults still enable nine locales; enabled:false disables one.
export const i18n = {
  locales: {
    'pt-br': ptBr,
    de: de,
    ru: ru,
    'zh-hant': zhHant,
    en: en,
    zh: zh,
    ja: ja,
    ko: ko,
    es: es,
  },
} satisfies NonNullable<ThemeConfigInput['i18n']>;
