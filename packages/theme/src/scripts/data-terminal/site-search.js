import { searchSite } from '../../search/client.js';

// Site files exist only in the active search, never in the user's knowledge graph.
export function siteFile(hit, records, origin) {
  const url = new URL(hit.url, origin);
  if (url.origin !== origin) return;
  const parts = url.pathname.split('/').filter(Boolean);
  const blogIndex = parts.indexOf('blog');
  const slug = decodeURIComponent(
    blogIndex < 0 ? parts.at(-1) : parts.slice(blogIndex + 1).join('/')
  );
  if (parts.at(-2) === 'dldata') return records.find((r) => !r.personal && r.recordId === slug);
  const fragment = parts.at(-2) === 'fragments';
  return {
    recordId: (fragment ? 'fragment-' : '') + slug + '.md',
    title: hit.meta.title || slug,
    siteUrl: url.href,
    sourceUrl: url.href,
    type: fragment ? 'FRAGMENT' : 'POST',
    // Keep full article text out of state comparisons and history serialization.
    read: () => hit.content,
  };
}

export function createSiteSearch(records, search = searchSite) {
  let active;
  return {
    results(query) {
      return active?.query === query ? active.files : undefined;
    },
    load(query) {
      if (active?.query === query) return active.pending;
      const request = { query };
      active = request;
      request.pending = (async () => {
        const matches = await search(query);
        const files = [];
        for (let i = 0; i < matches.length; i += 8) {
          if (active !== request) return;
          const hits = await Promise.all(matches.slice(i, i + 8).map((match) => match.data()));
          for (const hit of hits) {
            const file = siteFile(hit, records, location.origin);
            if (file) files.push(file);
          }
        }
        request.files = files;
        return files;
      })().catch((error) => {
        if (active === request) active = undefined;
        throw error;
      });
      return request.pending;
    },
  };
}
