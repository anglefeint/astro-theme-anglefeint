export const RELATION_TYPES = [
  'influenced',
  'builds_on',
  'extends',
  'challenges',
  'implements',
  'authored_by',
  'belongs_to',
  'precedes',
  'related_to',
  'cites',
];

export function nodeId(node) {
  return node.recordId || node.id;
}

export function validateKnowledge(records, entities = [], relations = [], topics = []) {
  const ids = new Set();
  for (const node of [...records, ...entities]) {
    const id = nodeId(node);
    if (!id || ids.has(id)) {
      throw new Error(`Duplicate knowledge identity: ${id}`);
    }
    ids.add(id);
  }

  validateRelations(records, entities, relations, ids);
  validateClassification(ids, relations);
  validateTopicNodes(topics, ids, records);
  return { entities, relations };
}

export function recordsForNode(records, knowledge, id) {
  const descendants = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const edge of knowledge.relations || []) {
      if (
        ['belongs_to', 'authored_by', 'implements'].includes(edge.type) &&
        descendants.has(edge.to) &&
        !descendants.has(edge.from)
      ) {
        descendants.add(edge.from);
        changed = true;
      }
    }
  }
  return records
    .filter((record) => descendants.has(record.recordId))
    .map((record) => record.recordId);
}
/**
 * @template {{recordId: string}} T
 * @param {T[]} records
 * @returns {(T & {topics: string[], directories: string[], directoryOrder: Record<string, number>, knowledgeTerms: string[]})[]}
 */
export function decorateRecords(records, topics, knowledge) {
  const memberships = topics.map((topic) => ({
    category: topic.category,
    ids: new Set([
      ...(topic.recordIds || []),
      ...(topic.rootId
        ? recordsForNode(records, knowledge, topic.rootId).filter(
            (id) =>
              !topic.recordIds?.length || records.find((record) => record.recordId === id)?.personal
          )
        : []),
    ]),
  }));
  return records.map((record) => ({
    ...record,
    topics: memberships
      .filter((topic) => topic.ids.has(record.recordId))
      .map((topic) => topic.category),
    directories: [
      ...memberships
        .filter((topic) => topic.ids.has(record.recordId))
        .map((topic) => topic.category),
      ...((!topics.length || record.personal) &&
      !topics.some((topic) => topic.category === record.category)
        ? [record.category]
        : []),
    ],
    directoryOrder: Object.fromEntries(
      topics
        .map((topic) => [topic.category, topic.recordIds?.indexOf(record.recordId) ?? -1])
        .filter(([, index]) => index >= 0)
    ),
    knowledgeTerms: [
      ...knowledge.relations
        .filter((edge) => edge.from === record.recordId)
        .map((edge) => knowledge.entities.find((entity) => entity.id === edge.to)?.label || ''),
      ...topics
        .filter((topic) =>
          memberships.find((entry) => entry.category === topic.category)?.ids.has(record.recordId)
        )
        .map((topic) => topic.title || ''),
    ],
  }));
}

function validateRelations(records, entities, relations, ids) {
  const relationIds = new Set();
  const works = new Set(records.map((record) => record.recordId));
  const kinds = new Map(entities.map((entity) => [entity.id, entity.kind]));
  for (const edge of relations) {
    if (
      relationIds.has(edge.id) ||
      !ids.has(edge.from) ||
      !ids.has(edge.to) ||
      edge.from === edge.to ||
      !RELATION_TYPES.includes(edge.type)
    ) {
      throw new Error(`Invalid knowledge relation: ${edge.id}`);
    }
    relationIds.add(edge.id);

    validateRoles(edge, works, kinds);
    validateEvidence(edge);
  }
}

function validateRoles(edge, works, kinds) {
  if (
    edge.type === 'authored_by' &&
    (!works.has(edge.from) || !['person', 'organization'].includes(kinds.get(edge.to)))
  ) {
    throw new Error(`Invalid authorship roles: ${edge.id}`);
  }
  if (edge.type === 'cites' && (!works.has(edge.from) || !works.has(edge.to))) {
    throw new Error(`Citations require two documents: ${edge.id}`);
  }
  if (edge.type === 'belongs_to' && !['concept', 'organization'].includes(kinds.get(edge.to))) {
    throw new Error(`Classification requires a concept or organization: ${edge.id}`);
  }
}

function validateEvidence(edge) {
  if (
    (edge.basis === 'source' && !edge.evidence?.length) ||
    !Array.isArray(edge.evidence) ||
    edge.evidence.some((url) => !/^https?:\/\//.test(url))
  ) {
    throw new Error(`Missing relation evidence: ${edge.id}`);
  }
  if (edge.basis === 'curation' && !['belongs_to', 'related_to'].includes(edge.type)) {
    throw new Error(`Historical claim needs source evidence: ${edge.id}`);
  }
}

function validateClassification(ids, relations) {
  const done = new Set(),
    visiting = new Set();
  function visit(id) {
    if (visiting.has(id)) {
      throw new Error(`Cyclic classification: ${id}`);
    }
    if (done.has(id)) {
      return;
    }
    visiting.add(id);
    relations
      .filter((edge) => edge.type === 'belongs_to' && edge.from === id)
      .forEach((edge) => visit(edge.to));
    visiting.delete(id);
    done.add(id);
  }
  ids.forEach(visit);
}

function validateTopicNodes(topics, ids, records) {
  for (const topic of topics) {
    for (const id of [
      ...(topic.recordIds || []),
      ...(topic.entityIds || []),
      ...(topic.sections || []).map((section) => section.nodeId),
      ...(topic.rootId ? [topic.rootId] : []),
    ]) {
      if (!ids.has(id)) {
        throw new Error(`Unknown topic node: ${topic.id}/${id}`);
      }
    }
    for (const id of topic.recordIds || []) {
      if (!records.some((record) => record.recordId === id)) {
        throw new Error(`Topic record is not a document: ${id}`);
      }
    }
  }
}
