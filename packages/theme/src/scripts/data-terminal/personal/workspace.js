import {
  BACKUP_LIMIT,
  emptyPersonal,
  validatePersonal,
  exportKnowledge,
  importKnowledge,
} from './data.js';
import { createPersonalStore } from './store.js';

import { HELP, changePersonal } from './commands.js';

const PERSONAL_COMMANDS = new Set([
  'topic',
  'add',
  'node',
  'link',
  'edit',
  'remove',
  'export',
  'import',
  'local',
]);
const UNAVAILABLE = 'Local storage is unavailable. Export/import and edits cannot be saved.';
export function createPersonalWorkspace({
  publicData,
  onChange,
  signal,
  store = createPersonalStore(),
  doc = document,
  report = () => {},
}) {
  let personal = emptyPersonal();
  let available = true;
  const ready = readSnapshot(store, publicData)
    .then((data) => {
      personal = data;
      if (!signal.aborted) {
        onChange(data);
      }
    })
    .catch((error) => {
      available = false;
      if (!signal.aborted) {
        report(error.message);
      }
    });
  let queue = Promise.resolve();
  function commit(change) {
    const pending = queue.then(async () => {
      await ready;
      if (signal.aborted) {
        throw new Error('Workspace closed before save.');
      }
      if (!available) {
        throw new Error(UNAVAILABLE);
      }
      const next = validatePersonal(change(structuredClone(personal)), publicData);
      await store.write(next);
      personal = next;
      if (!signal.aborted) {
        onChange(personal);
      }
    });
    queue = pending.catch(() => {});
    return pending;
  }
  signal.addEventListener('abort', close, { once: true });
  function close() {
    void store.close().catch(() => {});
  }
  return { execute, ready, help: HELP };

  async function execute(command, args) {
    if (!PERSONAL_COMMANDS.has(command)) {
      return;
    }
    if (command === 'import') {
      if (signal.aborted) {
        return { lines: [] };
      }
      if (!available) {
        return { lines: [UNAVAILABLE] };
      }
      return startImport(args, commit, { doc, signal, publicData, report });
    }
    try {
      if (command !== 'local' && command !== 'export') {
        return await saveCommand(command, args, commit);
      }
      await ready;
      await queue;
      if (signal.aborted) {
        return { lines: [] };
      }
      if (!available) {
        return { lines: [UNAVAILABLE] };
      }
      return readCommand(command, args, personal, { doc, publicData });
    } catch (error) {
      return { lines: [error.message] };
    }
  }
}

async function readSnapshot(store, publicData) {
  const saved = await store.read();
  return saved ? validatePersonal(saved, publicData) : emptyPersonal();
}

function startImport(args, commit, context) {
  if (args.length > 1 || (args[0] && args[0] !== 'replace')) {
    return { lines: ['import [replace]'] };
  }
  pickImport(args[0] === 'replace', commit, context);
  return {
    lines: ['Choose a JSON knowledge backup. import replace replaces only personal data.'],
  };
}

async function saveCommand(command, args, commit) {
  let output;
  await commit((data) => {
    output = changePersonal(data, command, args);
    return data;
  });
  return { lines: [`${output} · saved locally`] };
}

function listPersonal(personal) {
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
}

function downloadKnowledge(doc, publicData, personal) {
  const blob = new Blob([exportKnowledge(publicData, personal)], { type: 'application/json' });
  const url = URL.createObjectURL(blob),
    link = doc.createElement('a');
  link.href = url;
  link.download = 'dl-data-knowledge.json';
  try {
    doc.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return { lines: ['Knowledge backup exported (public snapshot + personal data).'] };
}

function pickImport(replace, commit, { doc, signal, publicData, report }) {
  const input = doc.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.hidden = true;
  function cleanup() {
    signal.removeEventListener('abort', cleanup);
    input.remove();
  }
  signal.addEventListener('abort', cleanup, { once: true });
  input.addEventListener('cancel', cleanup, { once: true });
  input.addEventListener(
    'change',
    async () => {
      try {
        const file = input.files?.[0];
        if (!file) {
          return;
        }
        if (file.size > BACKUP_LIMIT) {
          throw new Error('Import exceeds 2 MB.');
        }
        const json = await file.text();
        await commit((current) => importKnowledge(json, current, publicData, replace));
        if (!signal.aborted) {
          report('Personal knowledge imported and saved locally.');
        }
      } catch (error) {
        if (!signal.aborted) {
          report(error.message);
        }
      } finally {
        cleanup();
      }
    },
    { once: true }
  );
  doc.body.append(input);
  input.click();
}

function readCommand(command, args, personal, { doc, publicData }) {
  if (command === 'local') {
    return listPersonal(personal);
  }
  if (args.length) {
    return { lines: ['export'] };
  }
  return downloadKnowledge(doc, publicData, personal);
}
