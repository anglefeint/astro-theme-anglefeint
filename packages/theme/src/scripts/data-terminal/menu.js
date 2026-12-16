import { visibleRecords } from './model.js';

/**
 * @typedef {Object} DataMenuEntry
 * @property {string} id
 * @property {string} [title]
 * @property {import('astro:content').CollectionEntry<'dlData'>['data']} [record]
 * @property {string} [category]
 * @property {string} [sectionNodeId]
 * @property {DataMenuEntry[]} [children]
 * @property {string[]} recordIds
 */
/** Resolve recursive declarations into a validated tree of canonical records.
 * @param {import('../../project/schema.ts').DataMenuNode[]} declarations
 * @param {import('astro:content').CollectionEntry<'dlAtlas'>['data'][]} topics
 * @param {import('astro:content').CollectionEntry<'dlData'>['data'][]} records
 * @param {string} locale
 * @returns {DataMenuEntry[]}
 */
export function resolveDataMenu(declarations, topics, records, locale = 'en') {
  const ids = new Set();
  const topicIds = new Set();
  const topicsById = new Map(topics.map((topic) => [topic.id, topic]));
  const recordsById = new Map(records.map((record) => [record.recordId, record]));

  const roots = declarations.length ? declarations : defaultMenu(topics, records);
  const tree = roots.map((node) => resolve(node));
  if (topics.some((topic) => !topicIds.has(topic.id))) {
    throw new Error('DL Data menu must include each Atlas topic once.');
  }
  return tree;

  /**
   * @param {import('../../project/schema.ts').DataMenuNode} node
   * @param {import('astro:content').CollectionEntry<'dlAtlas'>['data']} [inheritedTopic]
   * @param {number} [depth]
   * @returns {DataMenuEntry}
   */
  function resolve(node, inheritedTopic, depth = 0) {
    registerNode(node, depth, ids);
    if (node.recordId) {
      return resolveLeaf(node, recordsById);
    }

    const topic = resolveTopic(node, inheritedTopic, topicsById, topicIds);
    const section = node.sectionId && topic?.sections?.find((s) => s.id === node.sectionId);
    if (node.sectionId && !section) {
      throw new Error(`Unknown DL Data menu section: ${node.sectionId}`);
    }

    const children = node.children ?? defaultChildren(node, topic, section);
    if (!Array.isArray(children) || !children.length) {
      throw new Error(`DL Data menu folder has no children: ${node.id}`);
    }
    const resolved = children.map((child) => resolve(child, topic, depth + 1));
    const recordIds = resolved.flatMap((child) => child.recordIds);

    validateMembership(node, topic, section, recordIds);
    const title = folderTitle(node, topic, section, locale);
    return {
      id: node.id,
      title,
      category: node.topicId ? topic.category : undefined,
      sectionNodeId: section?.nodeId,
      children: resolved,
      recordIds,
    };
  }
}

function defaultMenu(topics, records) {
  return topics.length
    ? topics.map((topic) => ({ id: topic.id, topicId: topic.id }))
    : [...new Set(records.map((record) => record.category))].sort().map((category) => ({
        id: category,
        title: category,
        children: visibleRecords(records, { category }).map((record) => ({
          id: `${category}-${record.recordId}`,
          recordId: record.recordId,
        })),
      }));
}

function resolveLeaf(node, recordsById) {
  const record = recordsById.get(node.recordId);
  if (!record || node.children || node.topicId || node.sectionId) {
    throw new Error(`Invalid DL Data record leaf: ${node.id}`);
  }
  return { id: node.id, record, recordIds: [record.recordId] };
}

function resolveTopic(node, inheritedTopic, topicsById, topicIds) {
  if (node.topicId && node.sectionId) {
    throw new Error(`A DL Data topic cannot also be a section: ${node.id}`);
  }
  const topic = node.topicId ? topicsById.get(node.topicId) : inheritedTopic;
  if (node.topicId && (!topic || inheritedTopic || topicIds.has(node.topicId))) {
    throw new Error(`Invalid or repeated DL Data menu topic: ${node.topicId}`);
  }
  if (node.topicId) {
    topicIds.add(node.topicId);
  }

  return topic;
}

function defaultChildren(node, topic, section) {
  function recordLeaf(recordId) {
    return { id: `${node.id}-${recordId}`, recordId };
  }

  if (section) {
    return section.recordIds.map(recordLeaf);
  }
  if (!node.topicId) {
    return;
  }
  if (topic.sections) {
    return topic.sections.map((section) => ({
      id: node.id + '-' + section.id,
      sectionId: section.id,
    }));
  }
  return topic.recordIds.map(recordLeaf);
}

function validateMembership(node, topic, section, recordIds) {
  if (topic && new Set(recordIds).size !== recordIds.length) {
    throw new Error(`Repeated work inside DL Data menu folder: ${node.id}`);
  }
  const expected = section?.recordIds || (node.topicId && topic.recordIds);
  if (
    expected &&
    (recordIds.length !== expected.length || recordIds.some((id) => !expected.includes(id)))
  ) {
    throw new Error(`Menu and Atlas must contain the same works: ${node.id}`);
  }
}

function folderTitle(node, topic, section, locale) {
  const title =
    node.translations?.[locale] ||
    node.title ||
    (section ? `${section.number} / ${section.title}` : topic?.title);
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error(`DL Data menu folder needs a title: ${node.id}`);
  }

  return title;
}

function registerNode(node, depth, ids) {
  if (!node || typeof node.id !== 'string' || !/^[\w-]+$/.test(node.id) || depth > 32) {
    throw new Error('Invalid DL Data menu node or nesting exceeds 32 levels.');
  }
  if (ids.has(node.id)) {
    throw new Error(`Duplicate DL Data menu ID: ${node.id}`);
  }
  ids.add(node.id);
}
