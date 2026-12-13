import {
  listCollections,
  searchRecordsTool,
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
  tools: () => [listCollections, searchRecordsTool, getRecord, getRelations, openRecord],
  usage: `Use a category from ${listCollections} with ${searchRecordsTool}. Pass a returned ID to ${getRecord} or ${getRelations}. Use ${openRecord} only when the user requests navigation. It changes the current tab.`,
};
