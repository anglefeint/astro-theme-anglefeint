import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { THEME } from '@anglefeint/site-config/theme';
import { THEME_CONFIG } from '@anglefeint/user-config';
import { ENABLED_LOCALES } from '@anglefeint/site-i18n/config';
import { custom, publicDir } from 'virtual:anglefeint-social';
import { resolveSocialImage } from './resolve.mjs';

export const prerender = true;
export const getStaticPaths: GetStaticPaths = async () => {
  // Explicit overrides also work with automatic text cards disabled.
  const keys = new Set<string>();
  const add = async (override: unknown, filePath?: string) => {
    if (!override) return;
    const image = await resolveSocialImage({
      override,
      filePath,
      publicDir,
      custom,
      enabled: false,
      data: { title: filePath ?? 'site' },
      fallback: undefined,
    });
    if (image?.key) keys.add(image.key);
  };
  await add(THEME_CONFIG.site.ogImage?.trim());
  for (const collection of ['blog', 'fragments'] as const) {
    if (collection === 'fragments' && !THEME.FRAGMENTS.enabled) continue;
    for (const entry of await getCollection(collection)) {
      if (ENABLED_LOCALES.includes(entry.id.split('/')[0]))
        await add(entry.data.ogImage, entry.filePath);
    }
  }
  return [...keys].map((key) => ({ params: { key } }));
};

export const GET: APIRoute = async ({ params }) => {
  const key = params.key;
  if (!key || !/^[a-f0-9]{24}$/.test(key)) return new Response(null, { status: 404 });
  const bytes = await readFile(path.join(custom.cacheDir, key + '.jpg'));
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/jpeg' } });
};
