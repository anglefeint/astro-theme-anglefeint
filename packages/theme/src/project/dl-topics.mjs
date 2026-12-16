// Project portable JSON into the same three collections used by legacy DL Data projects.
// Each topic must stand alone, including when its neighbours are removed.
export function expandTopics(topics, unlisted) {
  const atlas = [],
    records = [],
    entities = [],
    relations = [];
  const ids = new Set();
  function add(id) {
    if (!id || ids.has(id)) {
      throw new Error(`Missing or duplicate DL Data ID: ${id}`);
    }
    ids.add(id);
  }
  const topicIds = new Set();

  const collections = { atlas, records, entities, relations };
  for (const topic of topics) {
    appendTopic(topic, collections, topicIds, add);
  }
  if (unlisted && atlas.length) {
    appendUnlisted(unlisted, collections, ids, add);
  }

  return { atlas, records, knowledge: [{ id: 'topics', entities, relations }] };
}

function appendTopic(topic, { atlas, records, entities, relations }, topicIds, add) {
  const {
    id,
    category = id,
    records: works,
    entities: nodes = [],
    relations: links = [],
    views = [{ type: 'timeline' }],
    ...metadata
  } = topic;
  // Recursive navigation is resolved separately from the Atlas.
  delete metadata.children;
  if (!id || topicIds.has(id)) {
    throw new Error(`Missing or duplicate DL Data topic: ${id}`);
  }
  topicIds.add(id);
  if (!Array.isArray(works)) {
    throw new Error(`Expected records array for ${id}`);
  }
  if (!works.length) {
    return;
  }
  const recordIds = works.map((record) => record.recordId ?? record.id);
  const entityIds = nodes.map((node) => node.id);
  const local = new Set([...recordIds, ...entityIds]);
  for (const key of [...recordIds, ...entityIds]) {
    add(key);
  }

  appendRecords(works, records, recordIds, { id, category });

  for (const link of links) {
    if (!local.has(link.from) || !local.has(link.to)) {
      throw new Error(`Unknown relation endpoint: ${id}/${link.id}`);
    }
  }
  entities.push(...nodes);
  relations.push(...links);
  atlas.push({
    ...metadata,
    id,
    category,
    recordIds,
    entityIds,
    views: views.map((view) => ({ ...view, id: view.id ?? view.type })),
  });
}

function appendRecords(works, records, recordIds, { id, category }) {
  for (const [index, record] of works.entries()) {
    const recordId = recordIds[index];
    for (const target of record.related ?? []) {
      if (!recordIds.includes(target)) {
        throw new Error(`Unknown related work: ${id}/${target}`);
      }
    }
    records.push({
      ...record,
      recordId,
      category: record.category ?? category,
      sourceUrl: record.sourceUrl ?? record.url,
      published: record.published ?? record.year?.toString(),
    });
  }
}

function appendUnlisted(unlisted, { records, entities, relations }, ids, add) {
  for (const record of unlisted.records) {
    add(record.recordId);
  }
  for (const node of unlisted.entities) {
    add(node.id);
  }
  records.push(...unlisted.records);
  entities.push(...unlisted.entities);
  relations.push(...unlisted.relations.filter((edge) => ids.has(edge.from) && ids.has(edge.to)));
  for (const [index, record] of records.entries()) {
    const related = [...(record.related ?? []), ...(unlisted.related[record.recordId] ?? [])];
    records[index] = { ...record, related: related.filter((target) => ids.has(target)) };
  }
}
