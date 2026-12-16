import { createFilesystem } from '../terminal/filesystem.js';
import { createTerminalSession } from '../terminal/session.js';
import { parseCommand, COMMAND_HELP } from '../terminal/commands.js';
import { DL_DATA_ROOT, runCommand, primaryCategory, activeRecords } from './model.js';
import { completeInput } from './completion.js';

const FILE_COMMANDS = new Set(['ls', 'cd', 'pwd', 'cat', 'vi', 'vim', 'view', 'clear']);
export const WINDOW_COMMANDS = ['open', 'close', 'minimize', 'maximize', 'restore'];

const PERSONAL_COMMANDS = [
  'local',
  'topic',
  'add',
  'node',
  'link',
  'edit',
  'remove',
  'import',
  'export',
];
export function directoryPath(category = '') {
  return category.startsWith('user-')
    ? `/home/user/${category.slice(5)}`
    : `${DL_DATA_ROOT}${category ? `/${category}` : ''}`;
}

export function recordPath(record) {
  return `${directoryPath(primaryCategory(record))}/${record.recordId}.url`;
}
// The actual About shell engine, supplied with DL Data's own read-only link files.
export function createDataTerminalSession({
  records,
  labels,
  getState,
  onState,
  siteSearch,
  searchError,
  windowCommands,
  tools,
  personal,
  topics = [],
}) {
  const state = getState();

  const filesystem = linkFilesystem(records, state, topics);
  const shell = createTerminalSession({
    filesystem,
    labels,
    cwd: state.cwd || directoryPath(state.category),
    readFile: async (file) => file.content,
  });

  const context = {
    shell,
    records,
    labels,
    getState,
    onState,
    siteSearch,
    searchError,
    windowCommands,
    tools,
    personal,
  };
  return {
    get prompt() {
      return shell.prompt;
    },
    async sync(state) {
      await shell.execute(`cd ${state.cwd || directoryPath(state.category)}`);
    },
    async execute(input) {
      return dispatch(input, context);
    },
    completion(input, aliases) {
      return completeInput(input, {
        commands: completionCommands(siteSearch),
        records: activeRecords(records, getState().currentId),
        searchFiles: siteSearch ? aliases : [],
        files: getState()
          .searchResults?.filter((r) => r.siteUrl)
          .map((r) => r.recordId),
        filesystem,
        cwd: shell.cwd,
      });
    },
    complete(input) {
      return this.completion(input).input;
    },
  };
}

async function dispatch(input, context) {
  const { labels, siteSearch, getState, personal, tools } = context;
  let tokens;
  try {
    // Search takes the entire remainder verbatim, including apostrophes and quotes.
    const term = siteSearch && /^search\s+(.+)$/i.exec(input.trim());
    tokens = term ? ['search', term[1]] : parseCommand(input);
  } catch {
    return { lines: [labels.syntax] };
  }
  const [command, ...args] = tokens;
  if (!command) {
    return { lines: [] };
  }
  if (command === 'search' && siteSearch) {
    return search(input, args, context);
  }
  if (['open', 'cat', 'vi', 'vim', 'view'].includes(command) && args.length <= 1) {
    const file = readSearchResult(command, args, getState);
    if (file) {
      return file;
    }
  }
  if (tools && ['files', 'graph'].includes(command)) {
    return openTool(command, args, context);
  }
  if (personal && PERSONAL_COMMANDS.includes(command)) {
    return personal.execute(command, args);
  }
  if (command === 'help') {
    return help(labels, siteSearch);
  }
  return executeShell(input, tokens, context);
}

async function executeShell(input, tokens, context) {
  const [command, ...args] = tokens;
  const { shell, windowCommands, records, getState, onState } = context;
  if (WINDOW_COMMANDS.includes(command) && !args.length) {
    const result = await windowCommands?.command(command);
    return { ...result, prompt: shell.prompt };
  }
  if (FILE_COMMANDS.has(command)) {
    const result = await shell.execute(fileAlias(input, tokens, records));
    if (command === 'cd' && !result.lines?.length) {
      const category = categoryFromPath(shell.cwd);
      onState({
        ...getState(),
        mode: 'browse',
        query: '',
        category,
        nodeId: '',
        recordFilter: undefined,
        cwd: shell.cwd,
      });
    }
    return { ...result, prompt: shell.prompt };
  }

  return executeRecord(input, command, context);
}

function categoryFromPath(cwd) {
  if (cwd.startsWith('/home/user/')) {
    return 'user-' + cwd.slice('/home/user/'.length);
  }
  if (cwd.startsWith('/home')) {
    return 'user-';
  }
  if (cwd.startsWith(DL_DATA_ROOT + '/')) {
    return cwd.slice(DL_DATA_ROOT.length + 1);
  }
  return '';
}

async function executeRecord(
  input,
  command,
  { records, getState, onState, windowCommands, shell, labels }
) {
  const result = runCommand(records, getState(), input);
  if (!result.error) {
    if (['open', 'random'].includes(command)) {
      windowCommands?.reveal(records.find((record) => record.recordId === result.state.currentId));
    }
    if (result.state.category !== getState().category || command === 'browse') {
      await shell.execute(`cd ${directoryPath(result.state.category)}`);
    }
    onState({ ...result.state, cwd: shell.cwd });
  }
  const text = labels[result.output] || result.output;
  return {
    clear: result.clear,
    lines: result.clear ? [] : [text, ...(result.download ? [result.download] : [])],
    prompt: shell.prompt,
  };
}

async function search(input, args, { siteSearch, searchError, labels, getState, onState, shell }) {
  const query = args.join(' ').trim();
  if (!query || input.length > 512) {
    return { lines: [labels.usage] };
  }
  const previous = getState();
  try {
    const searchResults = await siteSearch.load(query);
    if (!searchResults || getState() !== previous) {
      return { lines: [] };
    }
    onState(
      {
        ...previous,
        mode: 'search',
        query,
        searchResults,
        currentId: searchResults[0]?.recordId || '',
        nodeId: '',
        recordFilter: undefined,
      },
      { pane: 'files' }
    );
    return {
      lines: [
        `${searchResults.length} ${labels.results}`,
        ...searchResults.slice(0, 8).map((file) => file.recordId),
      ],
      prompt: shell.prompt,
    };
  } catch {
    return { lines: [searchError || labels.failed] };
  }
}

function readSearchResult(command, args, getState) {
  const { searchResults, currentId } = getState();
  const name = args[0] || currentId;
  const file = searchResults?.find(
    (r) => r.siteUrl && (r.recordId === name || r.recordId === name + '.md')
  );
  if (file) {
    if (command === 'open') {
      location.assign(file.siteUrl);
      return { lines: [] };
    }
    if (command === 'cat') {
      return { lines: [file.read()] };
    }
    return {
      lines: [],
      reader: { path: file.recordId, title: file.title, content: file.read() },
    };
  }
}

function openTool(command, args, { records, labels, tools, shell }) {
  const record = args[0] ? records.find((r) => r.recordId === args[0].toUpperCase()) : undefined;
  if (args.length && (command === 'files' || !record)) {
    return { lines: [labels.usage] };
  }
  tools.open(command, record?.recordId);
  return { lines: [command], prompt: shell.prompt };
}

function help(labels, siteSearch) {
  return {
    lines: [
      labels.help,
      COMMAND_HELP,
      'vim <file> · view <file> · open [AF-id] · close · minimize · maximize · restore',
      'random · download [AF-id] · whoami',
      ...(siteSearch ? ['search <text|URL|ID>', 'vi [file.md] · open [file.md] · Tab'] : []),
      'files · graph [AF-id] · local (personal knowledge commands)',
    ],
  };
}

function linkFilesystem(records, state, topics) {
  const descriptors = activeRecords(records, state.currentId).flatMap((record) => {
    const paths = new Set([
      recordPath(record),
      ...(record.directories || record.topics || []).map(
        (category) => `${directoryPath(category)}/${record.recordId}.url`
      ),
    ]);
    return [...paths].map((path) => ({
      path,
      type: 'file',
      title: record.title,
      content: `[InternetShortcut]\nURL=${record.previewUrl || record.sourceUrl}\n`,
    }));
  });
  return createFilesystem(
    [
      { path: DL_DATA_ROOT, type: 'directory' },
      { path: '/home/user', type: 'directory' },
      ...topics
        .filter((topic) => topic.personal)
        .map((topic) => ({ path: directoryPath(topic.category), type: 'directory' })),
      ...descriptors,
    ],
    { maxEntries: 30000 }
  );
}

function fileAlias(input, tokens, records) {
  if (!['cat', 'vi', 'vim', 'view'].includes(tokens[0]) || tokens.length !== 2) {
    return input;
  }
  const id = tokens[1].replace(/\.url$/i, '').toUpperCase();
  const record = records.find((r) => r.recordId === id);
  return record ? `${tokens[0]} ${recordPath(record)}` : input;
}

function completionCommands(siteSearch) {
  return [
    ...new Set([
      ...FILE_COMMANDS,
      ...WINDOW_COMMANDS,
      'files',
      'graph',
      'help',
      ...(siteSearch ? ['search'] : []),
      'random',
      'download',
      'whoami',

      ...PERSONAL_COMMANDS,
    ]),
  ];
}
