import { listCollections, getRecord, getRelations, openRecord } from './names.js';
import { activeRecords, inDirectory } from '../data-terminal/model.js';
import { tool, page, pagination } from './tool.js';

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
  function find(key) {
    const record = data().records.find((r) => r.recordId === key);
    if (!record) {
      throw new Error('Unknown public record');
    }
    return record;
  }
  return [
    tool({
      name: listCollections,
      description: 'List public DL Data collections and their category keys.',
      properties: pagination,
      required: [],
      run: (args) =>
        page(
          data().topics.map(({ title, category }) => ({
            title,
            category,
            count: data().records.filter((r) => inDirectory(r, category)).length,
          })),
          args
        ),
    }),
    tool({
      name: getRecord,
      description: 'Read public metadata and the original source link for one record.',
      properties: { id },
      required: ['id'],
      run: ({ id }) => {
        const r = find(id);
        return {
          ...summary(r),
          summary: r.summary,
          source: r.source,
          sourceUrl: r.sourceUrl,
          tags: r.tags,
        };
      },
    }),
    tool({
      name: getRelations,
      description: 'Inspect curated links and directed knowledge relations for a public record.',
      properties: { id, ...pagination },
      required: ['id'],
      run: (args) => {
        return relationPage(find(args.id), data(), args);
      },
    }),
    tool({
      name: openRecord,
      description:
        'Navigate this tab to a public DL Data record on this site. Does not open the external source.',
      properties: { id },
      required: ['id'],
      run: ({ id }) => {
        const record = find(id);
        if (!/^[A-Za-z0-9_-]+$/.test(record.recordId)) {
          throw new Error('Invalid DL Data ID');
        }
        navigate(data().base + record.recordId + '/');
        return summary(record);
      },
      readOnly: false,
    }),
  ];
}

function summary({ recordId, title, author, published, type }) {
  return {
    id: recordId,
    title,
    author,
    published,
    type,
  };
}

function relationPage(record, { knowledge, records }, args) {
  const names = new Map([
    ...records.map((v) => [v.recordId, v.title]),
    ...knowledge.entities.map((e) => [e.id, e.label]),
  ]);
  const links = knowledge.relations
    .filter((e) => (e.from === args.id || e.to === args.id) && names.has(e.from) && names.has(e.to))
    .map(({ from, to, type, basis }) => ({
      from,
      to,
      type,
      basis,
      label: names.get(from === args.id ? to : from),
    }));
  for (const key of record.related || []) {
    if (names.has(key) && !links.some((e) => e.to === key || e.from === key)) {
      links.push({ from: args.id, to: key, type: 'related_to', label: names.get(key) });
    }
  }
  return page(links, args);
}
