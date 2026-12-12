import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { THEME } from '@anglefeint/site-config/theme';
import { ENABLED_LOCALES } from '@anglefeint/site-i18n/config';
import { fragmentCard } from './fragment';
import { socialKey } from './model.mjs';
import { renderSocialImage } from './render.mjs';

export const prerender = true;
export const getStaticPaths: GetStaticPaths = async () => {
  if (!THEME.FRAGMENTS.enabled || !THEME.SOCIAL_IMAGE.ENABLED) return [];
  const paths = new Map();
  for (const entry of await getCollection('fragments')) {
    const locale = entry.id.split('/')[0];
    if (!ENABLED_LOCALES.includes(locale) || entry.data.ogImage) continue;
    const data = fragmentCard(entry, locale);
    if (!data) continue;
    const key = socialKey(data);
    paths.set(key, { params: { key }, props: { data } });
  }
  return [...paths.values()];
};

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await renderSocialImage(props.data)), {
    headers: { 'Content-Type': 'image/jpeg' },
  });
