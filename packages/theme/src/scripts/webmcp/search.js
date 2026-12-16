import { searchSite as queryIndex } from '../../search/client.js';
import { searchSite } from './names.js';
import { tool, query, page, pagination } from './tool.js';

// Pagefind owns matching and ranking. Catalog metadata preserves get_article IDs.
export function siteSearchTool({ loadIndex, origin, searchBundle, searchIndex = queryIndex }) {
  return tool({
    name: searchSite,
    description:
      'Search the current language with the same full-text index and ranking as the site search. Results may include articles, Fragments and public DL Data records.',
    properties: {
      query: {
        ...query,
        description: 'Text, URL, article slug, Fragment ID or DL Data record ID.',
      },
      ...pagination,
    },
    required: ['query'],
    run: async (args) => {
      const matches = await searchIndex(args.query, searchBundle);
      const result = page(matches, args);
      if (!result.items.length) {
        return result;
      }
      const hits = await Promise.all(result.items.map((match) => match.data()));
      const rows = loadIndex ? await loadIndex() : [];
      const catalog = new Map(
        rows.filter((row) => row.url).map((row) => [new URL(row.url).pathname, row])
      );
      result.items = hits.map((hit) => {
        const url = new URL(hit.url, origin);
        if (url.origin !== origin) {
          throw new Error('Expected a same-origin search result');
        }
        const row = catalog.get(url.pathname);
        const parts = url.pathname.split('/').filter(Boolean);
        const kind = resultKind(parts.at(-2));
        return {
          kind,
          id: kind === 'page' ? url.pathname : decodeURIComponent(parts.at(-1)),
          title: hit.meta.title || url.pathname,
          description: hit.content.slice(0, 300),
          url: url.href,
          ...row,
        };
      });
      return result;
    },
  });
}

function resultKind(parent) {
  if (parent === 'dldata') {
    return 'dldata';
  }
  if (parent === 'fragments') {
    return 'fragment';
  }
  return 'page';
}
