// Package-owned project configuration.

import type { Messages } from '../../i18n/messages';
import { DEFAULT_MESSAGES } from '../../i18n/messages';
import { deepMerge } from '@anglefeint/astro-theme/utils/merge';
import { I18N, getLocaleConfig, getLocaleResolutionChain, type Locale } from './runtime.ts';

export function getMessages(locale: Locale): Messages {
  let resolved = DEFAULT_MESSAGES.en;

  for (const code of getLocaleResolutionChain(locale).reverse()) {
    const builtinMessages = DEFAULT_MESSAGES[code];
    if (builtinMessages) {
      resolved = deepMerge(resolved, builtinMessages);
    }

    const overrideMessages = getLocaleConfig(code).messages;
    if (overrideMessages) {
      resolved = deepMerge(resolved, overrideMessages);
    }
  }

  // Author text has one shared English default; UI translations keep their normal chain.
  resolved.home.transmission =
    I18N.locales[locale]?.messages?.home?.transmission ??
    I18N.locales.en?.messages?.home?.transmission ??
    DEFAULT_MESSAGES.en.home.transmission;

  return resolved;
}
