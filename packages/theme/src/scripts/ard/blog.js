import { searchSite, listArticles, getArticle } from '../webmcp/names.js';

export const blog = {
  id: 'blog',
  label: 'Blog',
  description: 'Find published articles by language and read their Markdown with original links.',
  queries: [
    'Find articles on a topic in my language.',
    'Read an article and cite its original URL.',
  ],
  capabilities: ['browse-articles', 'read-markdown'],
  instructions:
    'Choose a language and follow an article link in the Markdown index. The same index includes About when published.',
  tools: (search) => [...(search ? [searchSite] : []), listArticles, getArticle],
  usage: `Pass the exact article ID from ${listArticles} to ${getArticle}. Continue with nextOffset when present.`,
};
