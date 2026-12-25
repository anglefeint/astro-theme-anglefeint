import type { ThemeConfigInput } from '@anglefeint/astro-theme/config';
import { en } from './en';
import { zh } from './zh';
import { zhHant } from './zh-hant';
import { ja } from './ja';
import { ko } from './ko';
import { de } from './de';
import { es } from './es';
import { ptBr } from './pt-br';
import { ru } from './ru';

// All nine package locales start enabled. Use meta.enabled:false in a language file to disable it.
// Omitting an entry does not disable that language. The default language is always enabled.
export const i18n = {
  // Example override: defaultLocale: 'ja',
  locales: {
    en,
    zh,
    'zh-hant': zhHant,
    ja,
    ko,
    de,
    es,
    'pt-br': ptBr,
    ru,
  },
} satisfies NonNullable<ThemeConfigInput['i18n']>;
