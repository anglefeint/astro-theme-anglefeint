import { listArticles, getArticle, listFragments } from './names.js';
import { tool, page, pagination } from './tool.js';

import { siteSearchTool } from './search.js';

export function contentTools(options) {
  const { loadIndex, readMarkdown, kinds, search = true } = options;
  const tools = [];
  if (search && (kinds.length || options.loadPublic)) {
    tools.push(siteSearchTool(options));
  }
  if (kinds.includes('article')) {
    tools.push(
      tool({
        name: listArticles,
        description: 'List published articles in this language, newest first.',
        properties: pagination,
        required: [],
        run: async (args) =>
          page(
            (await loadIndex()).filter((i) => i.kind === 'article'),
            args
          ),
      }),
      tool({
        name: getArticle,
        description:
          'Read up to 12000 characters of public Markdown by the exact article id returned by list_articles. Continue with nextOffset.',
        properties: {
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
        required: ['id'],
        run: async ({ id, offset = 0 }) => {
          const item = (await loadIndex()).find((i) => i.kind === 'article' && i.id === id);
          if (!item) {
            throw new Error('Unknown public article');
          }
          const markdown = await readMarkdown(item.id);
          return {
            url: item.url,
            markdown: markdown.slice(offset, offset + 12000),
            nextOffset: offset + 12000 < markdown.length ? offset + 12000 : null,
          };
        },
      })
    );
  }
  if (kinds.includes('fragment')) {
    tools.push(
      tool({
        name: listFragments,
        description: 'List public Fragments with original links, newest first.',
        properties: pagination,
        required: [],
        run: async (args) =>
          page(
            (await loadIndex()).filter((i) => i.kind === 'fragment'),
            args
          ),
      })
    );
  }
  return tools;
}
