import { visibleRecords } from '../model.js';

// Declarations describe available views; renderers are a separate, closed registry.
export const ATLAS_TYPES = ['graph', 'timeline', 'tree'];
export function validateAtlas(topics, records) {
  const ids = new Set();
  const categories = new Set();
  for (const topic of topics) {
    if (ids.has(topic.id)) {
      throw new Error(`Duplicate atlas topic: ${topic.id}`);
    }
    ids.add(topic.id);
    if (categories.has(topic.category)) {
      throw new Error(`Duplicate atlas category: ${topic.category}`);
    }
    categories.add(topic.category);
    if (!topic.views.length) {
      throw new Error(`Invalid atlas views: ${topic.id}`);
    }
    if (!visibleRecords(records, { category: topic.category }).length) {
      throw new Error(`Atlas category has no records: ${topic.category}`);
    }

    validateSections(topic);
    validateViews(topic);
  }
  return topics;
}

export function atlasContext(records, topics, state, knowledge = { entities: [], relations: [] }) {
  const scope = visibleRecords(records, state).filter((r) => !r.siteUrl);
  const current = scope.find((record) => record.recordId === state.currentId) || scope[0];
  const topic =
    state.mode !== 'search' && topics.find((entry) => entry.category === state.category);
  // The index may be filtered by a concept; the atlas remains the whole topic.
  const atlasScope = visibleRecords(records, {
    ...state,
    recordFilter: undefined,
    nodeId: '',
  }).filter((r) => !r.siteUrl);
  const dates = atlasScope.filter((record) => record.published);
  const views =
    state.mode === 'search'
      ? [{ id: 'chronology', type: 'timeline' }]
      : topic?.views || [
          { id: 'connections', type: 'graph' },
          ...(dates.length > 1 ? [{ id: 'chronology', type: 'timeline' }] : []),
        ];
  const view = views.find((entry) => entry.id === state.atlasView) || views[0];
  // A visible point is always a real indexed work. Entities only supply headings.
  const nodes = atlasScope;

  const edges = atlasEdges(nodes, knowledge);
  const chronological = [...nodes].sort(
    (a, b) =>
      (a.published || '9999').localeCompare(b.published || '9999') ||
      a.recordId.localeCompare(b.recordId)
  );

  const groups = atlasGroups(nodes, chronological, topic, knowledge);
  return {
    topic,
    view,
    views,
    current,
    focusId: current?.recordId,
    nodes,
    edges,
    groups,
    timeline: chronological,
    scope: atlasScope,
  };
}

function validateSections(topic) {
  if (topic.sections) {
    const ids = topic.sections.flatMap((section) => section.recordIds);
    if (
      !topic.sections.length ||
      topic.sections.some((section) => !section.recordIds.length) ||
      new Set(topic.sections.map((section) => section.id)).size !== topic.sections.length ||
      new Set(ids).size !== ids.length ||
      ids.length !== topic.recordIds.length ||
      ids.some((id) => !topic.recordIds.includes(id))
    ) {
      throw new Error(`Sections must partition topic records: ${topic.id}`);
    }
  }
}

function validateViews(topic) {
  const views = new Set();
  for (const view of topic.views) {
    if (!ATLAS_TYPES.includes(view.type) || views.has(view.id)) {
      throw new Error(`Invalid atlas view: ${topic.id}/${view.id}`);
    }
    if (view.layout && !['network', 'lineage'].includes(view.layout)) {
      throw new Error(`Invalid atlas layout: ${topic.id}/${view.id}`);
    }
    if (view.layout === 'lineage') {
      const ids = (view.stages || []).flatMap((stage) => stage.recordIds);
      if (
        new Set(ids).size !== ids.length ||
        !ids.length ||
        ids.some((id) => !topic.recordIds.includes(id)) ||
        topic.recordIds.some((id) => !ids.includes(id))
      ) {
        throw new Error(`Lineage stages must contain each topic record once: ${topic.id}`);
      }
    }
    views.add(view.id);
  }
}

function atlasEdges(nodes, knowledge) {
  const ids = new Set(nodes.map((record) => record.recordId));
  const edges = knowledge.relations
    .filter((edge) => ids.has(edge.from) && ids.has(edge.to))
    .map((edge) => ({ ...edge, curated: true, tags: [] }));
  for (const record of nodes) {
    for (const id of record.related || []) {
      if (
        ids.has(id) &&
        !edges.some(
          (edge) =>
            (edge.from === record.recordId && edge.to === id) ||
            (edge.to === record.recordId && edge.from === id)
        )
      ) {
        edges.push({ from: record.recordId, to: id, curated: true, tags: [] });
      }
    }
  }

  return edges;
}

function conceptBranches(topic, knowledge) {
  const concepts = new Map(
    knowledge.entities
      .filter((entity) => entity.kind === 'concept')
      .map((entity) => [entity.id, entity])
  );
  const branches = new Set(topic?.rootId ? [topic.rootId] : []);
  let changed = true;
  while (changed) {
    changed = false;
    for (const edge of knowledge.relations) {
      if (
        edge.type === 'belongs_to' &&
        branches.has(edge.to) &&
        concepts.has(edge.from) &&
        !branches.has(edge.from)
      ) {
        branches.add(edge.from);
        changed = true;
      }
    }
  }

  return { concepts, branches };
}

function atlasGroups(nodes, chronological, topic, knowledge) {
  const { concepts, branches } = conceptBranches(topic, knowledge);
  const groups = topic?.sections
    ? topic.sections.map((section) => ({
        id: section.id,
        title: `${section.number} / ${section.title}`,
        period: section.period,
        description: section.description,
        records: section.recordIds
          .map((id) => nodes.find((record) => record.recordId === id))
          .filter(Boolean),
      }))
    : [];

  appendUnsectioned(groups, chronological, topic, { knowledge, concepts, branches });
  return groups;
}

function appendUnsectioned(groups, chronological, topic, { knowledge, concepts, branches }) {
  for (const record of chronological) {
    if (topic?.sections?.some((section) => section.recordIds.includes(record.recordId))) {
      continue;
    }
    const classification = knowledge.relations.find(
      (edge) =>
        edge.from === record.recordId &&
        edge.type === 'belongs_to' &&
        branches.has(edge.to) &&
        edge.to !== topic?.rootId
    );
    const id = classification?.to || 'records';
    let group = groups.find((entry) => entry.id === id);
    if (!group) {
      group = { id, title: concepts.get(id)?.label || topic?.title || '', records: [] };
      groups.push(group);
    }
    group.records.push(record);
  }
}
