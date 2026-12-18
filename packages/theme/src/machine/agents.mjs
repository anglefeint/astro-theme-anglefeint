import { defaults } from '../scaffold/project-config.mjs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createArd } from '../scripts/ard/index.js';

// Build adapter only. Both features share the existing public export ownership checks.
export async function prepareAgents({ options = {}, pages, groups, outputs, publicURL, title }) {
  const { webMcp, ard, defaultLocale, dlData, locales } = options;
  if (!webMcp && !ard) {
    return () => '';
  }
  const { fragments = defaults.theme.fragments.enabled, search = defaults.theme.search.enabled } =
    options;
  const root = publicURL('');

  function path(file) {
    return publicPath(publicURL(file));
  }
  const routes = { blog: [], fragments: [], dldata: [] };
  const catalogs = new Map();
  const html = new Map(pages.map(({ file, clean }) => [file, clean]));
  for (const lang of locales) {
    const posts = (groups.get(lang) ?? []).filter((p) => fragments || p.kind !== 'fragments');
    const rows = agentCatalog(posts);
    const kinds = [...new Set(rows.map((row) => row.kind))];

    if (webMcp && needsCatalog(kinds, search)) {
      const json = JSON.stringify(rows);
      const file = '_agents/' + lang + '-' + hash(json) + '.json';
      outputs.set(file, json);
      catalogs.set(lang, { index: path(file), kinds });
    }

    if (ard) {
      addRoutes(routes, { lang, posts, kinds }, { html, publicURL, dlData });
    }
  }
  let link = '';
  if (ard) {
    const files = createArd({ root, title, webMcp, search, routes });
    for (const [file, content] of Object.entries(files)) {
      outputs.set(file, content);
    }
    link = `<link data-anglefeint-machine="ard" rel="ard" href="${path('.well-known/ard.json')}">`;
  }
  if (!webMcp) {
    return () => link;
  }
  const client = await bundleClient();
  const entry = '_agents/webmcp-' + hash(client) + '.js';
  outputs.set(entry, client);
  return function agentHead({ file, clean }) {
    if (excluded(clean)) {
      return link;
    }
    const first = file.split('/')[0];
    const locale = locales.includes(first) ? first : defaultLocale;
    const catalog = catalogs.get(locale);
    const isDlDataPage = Boolean(dlData && hasPayload(clean));
    if (!catalog && !isDlDataPage) {
      return link;
    }
    const settings = {
      kinds: [],
      ...catalog,
      dlData: isDlDataPage,
      ...(search ? { searchBundle: path('pagefind/') } : { search: false }),
    };
    return (
      link +
      `<script type="module" data-anglefeint-machine="webmcp">if(document.modelContext?.registerTool||navigator.modelContext?.registerTool)import(${scriptValue(path(entry))}).then(m=>m.mount(${scriptValue(settings)})).catch(e=>console.warn("[WebMCP]",e))</script>`
    );
  };
}

export function agentCatalog(posts) {
  const rows = posts.flatMap(catalogEntries);
  return rows.sort((a, b) => (Date.parse(b.published) || 0) - (Date.parse(a.published) || 0));
}

function catalogEntries(post) {
  if (post.kind === 'fragments') {
    return post.entries.map(({ id, published, body }) => ({
      id,
      kind: 'fragment',
      published,
      url: new URL(id + '/', post.feedURL).href,
      description: body.slice(0, 1500),
    }));
  }
  return {
    kind: post.kind,
    id: publicPath(post.markdownURL),
    title: post.title,
    description: post.description,
    url: post.url,
    published: post.published,
  };
}

function needsCatalog(kinds, search) {
  return kinds.includes('article') || kinds.includes('fragment') || (search && kinds.length > 0);
}

function addRoutes(routes, { lang, posts, kinds }, { html, publicURL, dlData }) {
  const blog = sectionURL(lang, 'blog', html, publicURL);
  if (blog && kinds.includes('article')) {
    routes.blog.push({ lang, url: blog, markdown: publicURL(lang + '/llms.txt') });
  }
  const feed = posts.find((p) => p.kind === 'fragments');
  if (feed && kinds.includes('fragment')) {
    routes.fragments.push({ lang, url: feed.feedURL, markdown: feed.markdownURL });
  }
  const data = dlData && sectionURL(lang, 'dldata', html, publicURL);
  if (data) {
    routes.dldata.push({ lang, url: data });
  }
}

function sectionURL(lang, section, html, publicURL) {
  const route = lang + '/' + section + '/';
  for (const file of [route + 'index.html', route.slice(0, -1) + '.html']) {
    const source = html.get(file);
    if (source && !excluded(source) && (section !== 'dldata' || hasPayload(source))) {
      return publicURL(file.endsWith('/index.html') ? route : file);
    }
  }
}
async function bundleClient() {
  const { build } = await import('vite');
  const [result] = await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: 'error',
    build: {
      write: false,
      lib: {
        entry: fileURLToPath(new URL('../scripts/webmcp/index.js', import.meta.url)),
        formats: ['es'],
      },
    },
  });
  return result.output[0].code;
}

function excluded(clean) {
  return /<meta\b[^>]*name=["']robots["'][^>]*content=["'](?:noindex|none)/i.test(clean);
}

function hasPayload(clean) {
  return clean.includes('id="dl-data-payload"');
}

function hash(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

function scriptValue(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function publicPath(url) {
  return new URL(url).pathname;
}
