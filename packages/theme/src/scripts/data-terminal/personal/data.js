import { validateKnowledge, RELATION_TYPES } from '../atlas/knowledge.js';
const LIMITS = { records: 400, entities: 400, relations: 2000, topics: 50 };
export const BACKUP_LIMIT = 2_000_000;
export function emptyPersonal() {
  return { records: [], entities: [], relations: [], topics: [] };
}
export function safeUrl(value) {
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Only HTTP(S) source URLs are supported.');
  }
  return url.href;
}
export function validatePersonal(input, publicData) {
  if (!input || typeof input !== 'object') {
    throw new Error('Invalid personal data.');
  }
  const data = emptyPersonal();
  for (const key of Object.keys(data)) {
    if (!Array.isArray(input[key]) || input[key].length > LIMITS[key]) {
      throw new Error(`Invalid ${key} collection.`);
    }
    data[key] = input[key].map((item) => ({ ...item }));
  }

  data.records = data.records.map(normalizeRecord);
  data.entities = data.entities.map(normalizeEntity);
  data.relations = data.relations.map(normalizeRelation);
  const topicIds = new Set();
  data.topics = data.topics.map((topic) => normalizeTopic(topic, topicIds));
  if (data.records.some((record) => !topicIds.has(record.category))) {
    throw new Error('Personal record requires a personal topic.');
  }
  checkIdentities(data, publicData);
  validateKnowledge(
    [...publicData.records, ...data.records],
    [...publicData.entities, ...data.entities],
    [...publicData.relations, ...data.relations],
    data.topics
  );
  if (byteSize(JSON.stringify({ public: publicData, personal: data })) > BACKUP_LIMIT - 1000) {
    throw new Error('Knowledge backup exceeds the 2 MB import/export budget.');
  }
  return data;
}
export function exportKnowledge(publicData, personal, now = new Date()) {
  const envelope = {
    format: 'anglefeint-knowledge',
    version: 1,
    exportedAt: now.toISOString(),
    public: publicData,
    personal,
  };
  const formatted = JSON.stringify(envelope, null, 2);
  if (byteSize(formatted) <= BACKUP_LIMIT) {
    return formatted;
  }
  const compact = JSON.stringify(envelope);
  if (byteSize(compact) > BACKUP_LIMIT) {
    throw new Error('Knowledge backup exceeds the 2 MB import/export budget.');
  }
  return compact;
}

export function importKnowledge(json, current, publicData, replace = false) {
  if (typeof json !== 'string' || byteSize(json) > BACKUP_LIMIT) {
    throw new Error('Import exceeds 2 MB.');
  }
  const envelope = JSON.parse(json);
  if (
    !envelope ||
    typeof envelope !== 'object' ||
    envelope.format !== 'anglefeint-knowledge' ||
    envelope.version !== 1
  ) {
    throw new Error('Unsupported knowledge file version.');
  }
  const incoming = validatePersonal(envelope.personal, publicData);
  if (replace) {
    return incoming;
  }
  const merged = emptyPersonal();
  for (const key of Object.keys(merged)) {
    const entries = new Map(current[key].map((item) => [item.recordId || item.id, item]));
    for (const item of incoming[key]) {
      const identity = item.recordId || item.id;
      if (entries.has(identity) && JSON.stringify(entries.get(identity)) !== JSON.stringify(item)) {
        throw new Error(
          `Import conflict: ${identity}. Use import replace to restore the personal snapshot.`
        );
      }
      entries.set(identity, item);
    }
    merged[key] = [...entries.values()];
  }
  return validatePersonal(merged, publicData);
}

function byteSize(text) {
  return new TextEncoder().encode(text).length;
}

function text(value, max = 2000) {
  return typeof value === 'string' && value.length > 0 && value.length <= max;
}
function id(value) {
  return /^U-[A-Z0-9-]{1,90}$/.test(value);
}

function normalizeRecord(record) {
  if (
    !id(record.recordId) ||
    !text(record.title, 300) ||
    !/^user-[a-z0-9-]{1,60}$/.test(record.category)
  ) {
    throw new Error('Invalid personal record.');
  }
  if (
    record.published !== undefined &&
    (typeof record.published !== 'string' ||
      !/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(record.published))
  ) {
    throw new Error('Invalid publication date.');
  }
  return {
    recordId: record.recordId,
    title: record.title,
    category: record.category,
    sourceUrl: safeUrl(record.sourceUrl),
    ...(record.published ? { published: record.published } : {}),
    personal: true,
    openMode: 'external',
    type: 'WEBSITE',
    tags: [],
    related: [],
    author: '',
    source: 'Personal',
    summary: '',
  };
}

function normalizeEntity(entity) {
  if (
    !id(entity.id) ||
    !['person', 'concept', 'organization'].includes(entity.kind) ||
    !text(entity.label, 300)
  ) {
    throw new Error('Invalid personal entity.');
  }
  return {
    id: entity.id,
    kind: entity.kind,
    label: entity.label,
    ...(entity.sourceUrl ? { sourceUrl: safeUrl(entity.sourceUrl) } : {}),
  };
}

function normalizeRelation(edge) {
  if (
    !id(edge.id) ||
    !RELATION_TYPES.includes(edge.type) ||
    !['source', 'curation'].includes(edge.basis) ||
    !Array.isArray(edge.evidence) ||
    (edge.basis === 'source' && !edge.evidence.length) ||
    edge.evidence.length > 10
  ) {
    throw new Error('Invalid personal relation.');
  }
  if (edge.note && !text(edge.note)) {
    throw new Error('Invalid relation note.');
  }
  return {
    id: edge.id,
    from: edge.from,
    to: edge.to,
    type: edge.type,
    basis: edge.basis,
    evidence: edge.evidence.map(safeUrl),
    ...(edge.note ? { note: edge.note } : {}),
  };
}

function normalizeTopic(topic, topicIds) {
  if (
    !id(topic.id) ||
    !/^user-[a-z0-9-]{1,60}$/.test(topic.category) ||
    topicIds.has(topic.category) ||
    !text(topic.title, 300) ||
    !Array.isArray(topic.views) ||
    !topic.views.length ||
    topic.views.length > 3
  ) {
    throw new Error('Invalid personal topic.');
  }
  const views = new Set();
  topicIds.add(topic.category);
  return {
    id: topic.id,
    category: topic.category,
    title: topic.title,
    personal: true,
    recordIds: [],
    entityIds: [],
    ...(topic.rootId ? { rootId: topic.rootId } : {}),
    views: topic.views.map((view) => {
      if (
        !['graph', 'timeline', 'tree'].includes(view.type) ||
        !/^[a-z][a-z0-9-]{0,60}$/.test(view.id) ||
        views.has(view.id)
      ) {
        throw new Error('Invalid personal view.');
      }
      views.add(view.id);
      return { id: view.id, type: view.type };
    }),
  };
}

function checkIdentities(data, publicData) {
  const publicIds = new Set([
    ...publicData.records.map((record) => record.recordId),
    ...publicData.entities.map((entity) => entity.id),
    ...publicData.relations.map((edge) => edge.id),
    ...publicData.topics.map((topic) => topic.id),
  ]);
  const ownIds = new Set();
  for (const item of [...data.records, ...data.entities, ...data.relations, ...data.topics]) {
    const key = item.recordId || item.id;
    if (publicIds.has(key) || ownIds.has(key)) {
      throw new Error(`Identity collision: ${key}`);
    }
    ownIds.add(key);
  }
}
