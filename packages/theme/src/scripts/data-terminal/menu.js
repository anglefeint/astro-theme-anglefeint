/**
 * @typedef {Object} DataMenuEntry
 * @property {string} id
 * @property {string} [title]
 * @property {import('astro:content').CollectionEntry<'dlData'>['data']} [record]
 * @property {string} [category]
 * @property {string} [sectionNodeId]
 * @property {string} [period]
 * @property {DataMenuEntry[]} [children]
 * @property {string[]} recordIds
 */
/** Resolve recursive declarations into a validated tree of canonical records.
 * @param {{id:string, children?:import('../../project/schema.ts').DataMenuNode[]}[]} registry
 * @param {import('astro:content').CollectionEntry<'dlAtlas'>['data'][]} topics
 * @param {import('astro:content').CollectionEntry<'dlData'>['data'][]} records
 * @param {string} locale
 * @returns {DataMenuEntry[]}
 */
export function resolveDataMenu(registry, topics, records, locale = 'en') {
  const ids = new Set();
  const recordsById = new Map(records.map((record) => [record.recordId, record]));
  const children = new Map(registry.map((topic) => [topic.id, topic.children]));
  return topics.map((topic) =>
    resolve({ id: topic.id, children: children.get(topic.id) }, topic, 0)
  );

  /**
   * @param {import('../../project/schema.ts').DataMenuNode} node
   * @param {import('astro:content').CollectionEntry<'dlAtlas'>['data']} topic
   * @param {number} depth
   * @returns {DataMenuEntry}
   */
  function resolve(node, topic, depth) {
    registerNode(node, depth, ids);
    if (node.recordId) {
      return resolveLeaf(node, recordsById);
    }
    const section = node.sectionId && topic.sections?.find((s) => s.id === node.sectionId);
    if (node.sectionId && !section) {
      throw new Error(`Unknown DL Data menu section: ${node.sectionId}`);
    }
    const entries =
      node.children ?? defaultChildren(node, depth === 0 ? topic : undefined, section);
    if (!Array.isArray(entries) || !entries.length) {
      throw new Error(`DL Data menu folder has no children: ${node.id}`);
    }
    const resolved = entries.map((child) => resolve(child, topic, depth + 1));
    const recordIds = resolved.flatMap((child) => child.recordIds);
    const root = depth === 0 ? topic : undefined;
    validateMembership(node, root, section, recordIds);
    return {
      id: node.id,
      title: folderTitle(node, root, section, locale),
      category: root?.category,
      sectionNodeId: section?.nodeId,
      period: section?.period?.trim(),
      children: resolved,
      recordIds,
    };
  }
}

function resolveLeaf(node, recordsById) {
  const record = recordsById.get(node.recordId);
  if (!record || node.children || node.sectionId) {
    throw new Error(`Invalid DL Data record leaf: ${node.id}`);
  }
  return { id: node.id, record, recordIds: [record.recordId] };
}

function defaultChildren(node, topic, section) {
  function recordLeaf(recordId) {
    return { id: `${node.id}-${recordId}`, recordId };
  }

  if (section) {
    return section.recordIds.map(recordLeaf);
  }
  if (!topic) {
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
  if (new Set(recordIds).size !== recordIds.length) {
    throw new Error(`Repeated work inside DL Data menu folder: ${node.id}`);
  }
  const expected = section?.recordIds || topic?.recordIds;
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
