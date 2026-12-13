import { searchSite, listArticles, getArticle, listFragments } from './names.js';
import { tool, query, page, pagination } from './tool.js';

export function contentTools({ loadIndex, readMarkdown, kinds, search = true }) {
  const tools = [];
  if (search && kinds.length)
    tools.push(
      tool(
        searchSite,
        'Search public titles, descriptions and Fragment text in the current language.',
        { query, ...pagination },
        ['query'],
        async (args) => {
          const terms = args.query.trim().toLowerCase().split(/\s+/);
          const matches = (await loadIndex()).filter((item) => {
            const text = [item.title, item.description].join(' ').toLowerCase();
            return terms.every((term) => text.includes(term));
          });
          return page(matches, args);
        }
      )
    );
  if (kinds.includes('article'))
    tools.push(
      tool(
        listArticles,
        'List published articles in this language, newest first.',
        pagination,
        [],
        async (args) =>
          page(
            (await loadIndex()).filter((i) => i.kind === 'article'),
            args
          )
      ),
      tool(
        getArticle,
        'Read up to 12000 characters of public Markdown by the exact article id returned by list_articles. Continue with nextOffset.',
        {
          id: {
            type: 'string',
            maxLength: 2048,
            description:
              'Exact article id returned by list_articles or an article result from search_site.',
          },
          offset: {
            ...pagination.offset,
            description:
              'Starting offset in the Markdown text, in UTF-16 code units. Defaults to 0. Use nextOffset to continue reading.',
          },
        },
        ['id'],
        async ({ id, offset = 0 }) => {
          const item = (await loadIndex()).find((i) => i.kind === 'article' && i.id === id);
          if (!item) throw new Error('Unknown public article');
          const markdown = await readMarkdown(item.id);
          return {
            url: item.url,
            markdown: markdown.slice(offset, offset + 12000),
            nextOffset: offset + 12000 < markdown.length ? offset + 12000 : null,
          };
        }
      )
    );
  if (kinds.includes('fragment'))
    tools.push(
      tool(
        listFragments,
        'List public Fragments with original links, newest first.',
        pagination,
        [],
        async (args) =>
          page(
            (await loadIndex()).filter((i) => i.kind === 'fragment'),
            args
          )
      )
    );
  return tools;
}
