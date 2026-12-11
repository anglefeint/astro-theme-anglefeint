import {
  emptyPersonal,
  validatePersonal,
  safeUrl,
  exportKnowledge,
  importKnowledge,
} from './data.js';
import { createPersonalStore } from './store.js';
import { RELATION_TYPES } from '../atlas/knowledge.js';
const HELP = [
  'topic <slug> "<title>" [graph|timeline|tree]',
  'add <url> "<title>" [topic-slug]',
  'node <person|concept|organization> "<label>" [topic-slug]',
  'link <from-id> <relation> <to-id> <evidence-url> [curation]',
  'edit <personal-id> "<title>" [source-url] · remove <personal-id>',
  'export · import [replace] · local',
  'Personal data stays in this browser. Export a backup before clearing browser data.',
];
export function createPersonalWorkspace({
  publicData,
  onChange,
  signal,
  store = createPersonalStore(),
  doc = document,
  report = () => {},
}) {
  let personal = emptyPersonal(),
    available = true;
  const newId = () =>
    'U-' + globalThis.crypto.randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase();
  const ready = store
    .read()
    .then((saved) => {
      if (saved) personal = validatePersonal(saved, publicData);
      if (!signal.aborted) onChange(personal);
    })
    .catch((error) => {
      available = false;
      if (!signal.aborted) report(error.message);
    });
  let queue = Promise.resolve();
  const commit = (change) => {
    const pending = queue.then(async () => {
      await ready;
      if (signal.aborted) throw new Error('Workspace closed before save.');
      if (!available)
        throw new Error('Local storage is unavailable. Export/import and edits cannot be saved.');
      const next = validatePersonal(change(structuredClone(personal)), publicData);
      await store.write(next);
      personal = next;
      if (!signal.aborted) onChange(personal);
    });
    queue = pending.catch(() => {});
    return pending;
  };
  const ensureTopic = (data, slug = 'research', title, type) => {
    if (
      !/^[a-z0-9][a-z0-9-]{0,59}$/.test(slug) ||
      (type && !['graph', 'timeline', 'tree'].includes(type))
    )
      throw new Error('Invalid personal topic slug or view.');
    const category = `user-${slug}`;
    const existing = data.topics.find((topic) => topic.category === category);
    if (existing) {
      if (title) {
        existing.title = title;
        const root = data.entities.find((entity) => entity.id === existing.rootId);
        if (root) root.label = title;
      }
      if (type) existing.views = [{ id: 'default', type }];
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
  };
  function pickImport(replace) {
    const input = doc.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.hidden = true;
    const cleanup = () => input.remove();
    signal.addEventListener('abort', cleanup, { once: true });
    input.addEventListener('cancel', cleanup, { once: true });
    input.addEventListener(
      'change',
      async () => {
        try {
          const file = input.files?.[0];
          if (!file) return;
          if (file.size > 2_000_000) throw new Error('Import exceeds 2 MB.');
          const json = await file.text();
          await commit((current) => importKnowledge(json, current, publicData, replace));
          report('Personal knowledge imported and saved locally.');
        } catch (error) {
          report(error.message);
        } finally {
          cleanup();
        }
      },
      { once: true }
    );
    doc.body.append(input);
    input.click();
  }
  async function execute(command, args) {
    if (
      !['topic', 'add', 'node', 'link', 'edit', 'remove', 'export', 'import', 'local'].includes(
        command
      )
    )
      return;
    // Picker activation is synchronous, before awaiting IndexedDB.
    if (command === 'import') {
      if (args.length > 1 || (args[0] && args[0] !== 'replace'))
        return { lines: ['import [replace]'] };
      pickImport(args[0] === 'replace');
      return {
        lines: ['Choose a JSON knowledge backup. import replace replaces only personal data.'],
      };
    }
    await ready;
    if (command === 'local')
      return {
        lines: [
          ...HELP,
          `${personal.records.length} records · ${personal.entities.length} entities · ${personal.relations.length} relations`,
          ...personal.records.map((record) => `${record.recordId} ${record.title}`),
          ...personal.entities.map((entity) => `${entity.id} ${entity.kind} ${entity.label}`),
          ...personal.relations.map((edge) => `${edge.id} ${edge.from} ${edge.type} ${edge.to}`),
          ...personal.topics.map(
            (topic) => `${topic.id} /home/user/${topic.category.slice(5)} ${topic.title}`
          ),
        ],
      };
    if (command === 'export') {
      if (args.length) return { lines: ['export'] };
      const blob = new Blob([exportKnowledge(publicData, personal)], { type: 'application/json' });
      const url = URL.createObjectURL(blob),
        link = doc.createElement('a');
      link.href = url;
      link.download = 'dl-data-knowledge.json';
      doc.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return { lines: ['Knowledge backup exported (public snapshot + personal data).'] };
    }
    let output;
    try {
      await commit((data) => {
        if (command === 'topic') {
          if (args.length < 2 || args.length > 3) throw new Error(HELP[0]);
          const category = ensureTopic(data, args[0], args[1], args[2]);
          output = `/home/user/${category.slice(5)}`;
        } else if (command === 'add') {
          if (args.length < 2 || args.length > 3) throw new Error(HELP[1]);
          const category = ensureTopic(data, args[2]);
          const recordId = newId();
          data.records.push({ recordId, title: args[1], sourceUrl: safeUrl(args[0]), category });
          const root = data.topics.find((topic) => topic.category === category).rootId;
          data.relations.push({
            id: newId(),
            from: recordId,
            to: root,
            type: 'belongs_to',
            basis: 'curation',
            evidence: [],
            note: 'Personal classification.',
          });
          output = recordId;
        } else if (command === 'node') {
          if (args.length < 2 || args.length > 3) throw new Error(HELP[2]);
          const category = ensureTopic(data, args[2]);
          const id = newId();
          data.entities.push({ id, kind: args[0], label: args[1] });
          data.relations.push({
            id: newId(),
            from: id,
            to: data.topics.find((topic) => topic.category === category).rootId,
            type: 'belongs_to',
            basis: 'curation',
            evidence: [],
            note: 'Personal classification.',
          });
          output = id;
        } else if (command === 'link') {
          if (
            args.length < 4 ||
            args.length > 5 ||
            !RELATION_TYPES.includes(args[1]) ||
            (args[4] && args[4] !== 'curation')
          )
            throw new Error(HELP[3]);
          const id = newId();
          data.relations.push({
            id,
            from: args[0],
            type: args[1],
            to: args[2],
            evidence: [safeUrl(args[3])],
            basis: args[4] === 'curation' ? 'curation' : 'source',
          });
          output = id;
        } else {
          if (!args[0]?.startsWith('U-'))
            throw new Error('Public knowledge is read-only. Use a personal U- identity.');
          const collection = Object.values(data).find((items) =>
            items.some((item) => (item.recordId || item.id) === args[0])
          );
          if (!collection) throw new Error('Personal identity not found.');
          if (command === 'remove') {
            if (args.length !== 1) throw new Error('remove <personal-id>');
            collection.splice(
              collection.findIndex((item) => (item.recordId || item.id) === args[0]),
              1
            );
          } else {
            if (args.length < 2 || args.length > 3) throw new Error(HELP[4]);
            const item = collection.find((item) => (item.recordId || item.id) === args[0]);
            if (item.from)
              throw new Error('Remove and recreate a relation to edit its meaning or evidence.');
            if (item.label) item.label = args[1];
            else {
              item.title = args[1];
              if (item.rootId) {
                const root = data.entities.find((entity) => entity.id === item.rootId);
                if (root) root.label = args[1];
              }
            }
            if (args[2]) {
              if (!item.recordId) throw new Error('Only records have source URLs.');
              item.sourceUrl = safeUrl(args[2]);
            }
          }
          output = args[0];
        }
        return data;
      });
      return { lines: [`${output} · saved locally`] };
    } catch (error) {
      return { lines: [error.message] };
    }
  }
  signal.addEventListener(
    'abort',
    () => {
      void store.close().catch(() => {});
    },
    { once: true }
  );
  return { execute, ready, help: HELP };
}
