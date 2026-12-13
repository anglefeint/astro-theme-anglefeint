import { searchSite, listFragments } from '../webmcp/names.js';

export const fragments = {
  id: 'fragments',
  label: 'Fragments',
  description: 'Browse public short posts by language and publication date.',
  queries: ['Show the latest Fragments.', 'Find a short post and cite its original link.'],
  capabilities: ['browse-fragments', 'read-markdown'],
  instructions:
    'Open the Markdown feed for the requested language and cite the original link for each Fragment.',
  tools: (search) => [...(search ? [searchSite] : []), listFragments],
  usage: `Use ${listFragments} for recent excerpts. Use the Markdown feed for full text.`,
};
