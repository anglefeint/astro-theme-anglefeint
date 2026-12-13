import {
  listCollections,
  searchRecordsTool,
  getRecord,
  getRelations,
  openRecord,
} from './names.js';
import { activeRecords, inDirectory, searchRecords } from '../data-terminal/model.js';
import { tool, query, page, pagination } from './tool.js';

// Use only the immutable public page payload. Never read the user's workspace or session.
export function dlDataTools(loadPublic, navigate) {
  let dlData;
  function data() {
    if (!dlData) {
      const { records, topics, knowledge, base } = loadPublic();
      dlData = { records: activeRecords(records), topics, knowledge, base };
    }
    return dlData;
  }
  const id = { type: 'string', maxLength: 128, description: 'Exact public record ID.' };
  const find = (key) => {
    const record = data().records.find((r) => r.recordId === key);
    if (!record) throw new Error('Unknown public record');
    return record;
  };
  const summary = ({ recordId, title, author, published, type }) => ({
    id: recordId,
    title,
    author,
    published,
    type,
  });
  return [
    tool(
      listCollections,
      'List public DL Data collections and their category keys.',
      pagination,
      [],
      (args) =>
        page(
          data().topics.map(({ title, category }) => ({
            title,
            category,
            count: data().records.filter((r) => inDirectory(r, category)).length,
          })),
          args
        )
    ),
    tool(
      searchRecordsTool,
      'Find public DL Data records by words or a category from list_collections.',
      {
        query,
        category: {
          type: 'string',
          maxLength: 160,
          description: 'Category key from list_collections. Omit to search all public collections.',
        },
        ...pagination,
      },
      [],
      (args) => {
        const records = data().records.filter(
          (r) => !args.category || inDirectory(r, args.category)
        );
        return page((args.query ? searchRecords(records, args.query) : records).map(summary), args);
      }
    ),
    tool(
      getRecord,
      'Read public metadata and the original source link for one record.',
      { id },
      ['id'],
      ({ id }) => {
        const r = find(id);
        return {
          ...summary(r),
          summary: r.summary,
          source: r.source,
          sourceUrl: r.sourceUrl,
          tags: r.tags,
        };
      }
    ),
    tool(
      getRelations,
      'Inspect curated links and directed knowledge relations for a public record.',
      { id, ...pagination },
      ['id'],
      (args) => {
        const r = find(args.id);
        const { knowledge, records } = data();
        const names = new Map([
          ...records.map((v) => [v.recordId, v.title]),
          ...knowledge.entities.map((e) => [e.id, e.label]),
        ]);
        const links = knowledge.relations
          .filter(
            (e) => (e.from === args.id || e.to === args.id) && names.has(e.from) && names.has(e.to)
          )
          .map(({ from, to, type, basis }) => ({
            from,
            to,
            type,
            basis,
            label: names.get(from === args.id ? to : from),
          }));
        for (const key of r.related || [])
          if (names.has(key) && !links.some((e) => e.to === key || e.from === key))
            links.push({ from: args.id, to: key, type: 'related_to', label: names.get(key) });
        return page(links, args);
      }
    ),
    tool(
      openRecord,
      'Navigate this tab to a public DL Data record on this site. Does not open the external source.',
      { id },
      ['id'],
      ({ id }) => {
        const record = find(id);
        if (!/^[A-Za-z0-9_-]+$/.test(record.recordId)) throw new Error('Invalid DL Data ID');
        navigate(data().base + record.recordId + '/');
        return summary(record);
      },
      false
    ),
  ];
}
