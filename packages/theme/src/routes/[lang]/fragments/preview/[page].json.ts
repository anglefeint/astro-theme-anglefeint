import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, render } from 'astro:content';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { THEME } from '@anglefeint/site-config/theme';
import { ENABLED_LOCALES, localePath } from '@anglefeint/site-i18n/config';
import { fragmentsForLocale } from '../../../../utils/fragments';
import { fragmentPreview } from '../../../../utils/fragment-preview';
import { FRAGMENT_PREVIEW_PAGE_SIZE } from '../../../../utils/fragment-preview-pagination.js';
import { rewriteFragmentImages } from '../../../../covers/fragment-render.mjs';
import imageData from 'virtual:anglefeint-blog-covers';

export const getStaticPaths = (async () => {
  if (!THEME.FRAGMENTS.enabled) return [];
  const all = await getCollection('fragments');
  return ENABLED_LOCALES.flatMap((lang) => {
    const entries = fragmentsForLocale(all, lang);
    const totalPages = Math.ceil(entries.length / FRAGMENT_PREVIEW_PAGE_SIZE);
    return Array.from({ length: totalPages }, (_, index) => ({
      params: { lang, page: String(index + 1) },
      props: {
        lang,
        page: index + 1,
        totalPages,
        totalCount: entries.length,
        entries: entries.slice(
          index * FRAGMENT_PREVIEW_PAGE_SIZE,
          (index + 1) * FRAGMENT_PREVIEW_PAGE_SIZE
        ),
      },
    }));
  });
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, url }) => {
  const { lang, page, totalPages, totalCount, entries } = props;
  const container = await AstroContainer.create();
  const rendered = [];
  for (const entry of entries) {
    const { Content } = await render(entry);
    const html = rewriteFragmentImages(await container.renderToString(Content), imageData);
    rendered.push({
      href: localePath(lang, `/fragments/${entry.data.id}/`),
      date: entry.data.pubDate.toISOString(),
      title: entry.data.title,
      preview: fragmentPreview(html, url),
    });
  }
  return Response.json(
    { version: 1, page, totalPages, totalCount, entries: rendered },
    {
      headers: { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-cache' },
    }
  );
};
