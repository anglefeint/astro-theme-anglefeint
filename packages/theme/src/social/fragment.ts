import type { CollectionEntry } from 'astro:content';
import { SITE_AUTHOR, SITE_TITLE } from '@anglefeint/site-config/site';
import { THEME } from '@anglefeint/site-config/theme';
import { getMessages } from '@anglefeint/site-i18n/messages';
import type { Locale } from '@anglefeint/site-i18n/config';
import { fragmentText, boundedExcerpt } from './fragment-text.mjs';

// The detail page and prerendered endpoint both use the glob loader's cached HTML.
export function fragmentCard(entry: CollectionEntry<'fragments'>, locale: Locale) {
  const title = entry.data.title?.trim() || '';
  const text = fragmentText(entry.rendered?.html ?? '');
  if (!title && !text) return undefined;
  return {
    kind: 'fragment',
    title: boundedExcerpt(title),
    text: title === text ? '' : boundedExcerpt(text),
    date: entry.data.pubDate.toISOString().slice(0, 10),
    author: SITE_AUTHOR,
    site: SITE_TITLE,
    locale,
    label: getMessages(locale).fragments.title,
    showCredits: THEME.FOOTER?.SHOW_CREDITS ?? true,
  };
}
