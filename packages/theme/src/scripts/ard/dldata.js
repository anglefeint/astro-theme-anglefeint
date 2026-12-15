import {
  searchSite,
  listCollections,
  getRecord,
  getRelations,
  openRecord,
} from '../webmcp/names.js';

export const dlData = {
  id: 'dldata',
  label: 'DL Data',
  description: 'Explore public collections, original sources and curated knowledge relationships.',
  queries: [
    'Which DL Data collections can I explore?',
    'Find related records and explain their connections.',
  ],
  capabilities: ['browse-collections', 'explore-relations'],
  instructions:
    'Open the DL Data page for the requested language. Browse the public directory, select a record and inspect its Knowledge Atlas.',
  tools: (search) => [
    ...(search ? [searchSite] : []),
    listCollections,
    getRecord,
    getRelations,
    openRecord,
  ],
  usage: `Use ${listCollections} to browse collections. Pass a public record ID to ${getRecord} or ${getRelations}. Use ${openRecord} only when the user requests navigation. It changes the current tab.`,
};
