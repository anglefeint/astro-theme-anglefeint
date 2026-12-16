import { safeUrl } from './data.js';
import { RELATION_TYPES } from '../atlas/knowledge.js';
export const HELP = [
  'topic <slug> "<title>" [graph|timeline|tree]',
  'add <url> "<title>" [topic-slug]',
  'node <person|concept|organization> "<label>" [topic-slug]',
  'link <from-id> <relation> <to-id> <evidence-url> [curation]',
  'edit <personal-id> "<title>" [source-url] · remove <personal-id>',
  'export · import [replace] · local',
  'Personal data stays in this browser. Export a backup before clearing browser data.',
];

export function changePersonal(data, command, args) {
  switch (command) {
    case 'topic': {
      if (args.length < 2 || args.length > 3) {
        throw new Error(HELP[0]);
      }
      const category = ensureTopic(data, args[0], args[1], args[2]);
      return `/home/user/${category.slice(5)}`;
    }
    case 'add':
      return addItem(data, args, false);
    case 'node':
      return addItem(data, args, true);
    case 'link':
      return link(data, args);
    case 'remove':
    case 'edit':
      return updateItem(data, command, args);
    default:
      throw new Error('Unknown personal command.');
  }
}
function newId() {
  return 'U-' + globalThis.crypto.randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase();
}
function ensureTopic(data, slug = 'research', title, type) {
  if (
    !/^[a-z0-9][a-z0-9-]{0,59}$/.test(slug) ||
    (type && !['graph', 'timeline', 'tree'].includes(type))
  ) {
    throw new Error('Invalid personal topic slug or view.');
  }
  const category = `user-${slug}`;
  const existing = data.topics.find((topic) => topic.category === category);
  if (existing) {
    if (title) {
      existing.title = title;
      const root = data.entities.find((entity) => entity.id === existing.rootId);
      if (root) {
        root.label = title;
      }
    }
    if (type) {
      existing.views = [{ id: 'default', type }];
    }
  } else {
    const rootId = newId();
    data.entities.push({ id: rootId, kind: 'concept', label: title || slug });
    data.topics.push({
      rootId,
      id: newId(),
      category,
      title: title || slug,
      personal: true,
      recordIds: [],
      entityIds: [],
      views: [{ id: 'default', type: type || 'graph' }],
    });
  }
  return category;
}
function addItem(data, args, node) {
  if (args.length < 2 || args.length > 3) {
    throw new Error(HELP[node ? 2 : 1]);
  }
  const category = ensureTopic(data, args[2]);
  const id = newId();
  if (node) {
    data.entities.push({ id, kind: args[0], label: args[1] });
  } else {
    data.records.push({ recordId: id, title: args[1], sourceUrl: safeUrl(args[0]), category });
  }

  data.relations.push({
    id: newId(),
    from: id,
    to: data.topics.find((topic) => topic.category === category).rootId,
    type: 'belongs_to',
    basis: 'curation',
    evidence: [],
    note: 'Personal classification.',
  });
  return id;
}
function link(data, args) {
  if (
    args.length < 4 ||
    args.length > 5 ||
    !RELATION_TYPES.includes(args[1]) ||
    (args[4] && args[4] !== 'curation')
  ) {
    throw new Error(HELP[3]);
  }
  const id = newId();
  data.relations.push({
    id,
    from: args[0],
    type: args[1],
    to: args[2],
    evidence: [safeUrl(args[3])],
    basis: args[4] === 'curation' ? 'curation' : 'source',
  });
  return id;
}
function updateItem(data, command, args) {
  if (!args[0]?.startsWith('U-')) {
    throw new Error('Public knowledge is read-only. Use a personal U- identity.');
  }
  const collection = Object.values(data).find((items) =>
    items.some((item) => (item.recordId || item.id) === args[0])
  );
  if (!collection) {
    throw new Error('Personal identity not found.');
  }
  if (command === 'remove') {
    if (args.length !== 1) {
      throw new Error('remove <personal-id>');
    }
    collection.splice(
      collection.findIndex((item) => (item.recordId || item.id) === args[0]),
      1
    );

    return args[0];
  }
  if (args.length < 2 || args.length > 3) {
    throw new Error(HELP[4]);
  }
  const item = collection.find((item) => (item.recordId || item.id) === args[0]);
  if (item.from) {
    throw new Error('Remove and recreate a relation to edit its meaning or evidence.');
  }
  if (item.label) {
    item.label = args[1];
  } else {
    item.title = args[1];
    if (item.rootId) {
      const root = data.entities.find((entity) => entity.id === item.rootId);
      if (root) {
        root.label = args[1];
      }
    }
  }
  if (args[2]) {
    if (!item.recordId) {
      throw new Error('Only records have source URLs.');
    }
    item.sourceUrl = safeUrl(args[2]);
  }

  return args[0];
}
