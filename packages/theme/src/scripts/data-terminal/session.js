import { createFilesystem } from '../terminal/filesystem.js';
import { createTerminalSession } from '../terminal/session.js';
import { parseCommand, COMMAND_HELP } from '../terminal/commands.js';
import { DL_DATA_ROOT, runCommand, primaryCategory, activeRecords } from './model.js';
import { completeInput } from './completion.js';

const FILE_COMMANDS = new Set(['ls', 'cd', 'pwd', 'cat', 'vi', 'vim', 'view', 'clear']);
export const WINDOW_COMMANDS = ['open', 'close', 'minimize', 'maximize', 'restore'];
export const directoryPath = (category = '') =>
  category.startsWith('user-')
    ? `/home/user/${category.slice(5)}`
    : `${DL_DATA_ROOT}${category ? `/${category}` : ''}`;
export const recordPath = (record) =>
  `${directoryPath(primaryCategory(record))}/${record.recordId}.url`;

// The actual About shell engine, supplied with DL Data's own read-only link files.
export function createDataTerminalSession({
  records,
  labels,
  getState,
  onState,
  windowCommands,
  tools,
  personal,
  topics = [],
}) {
  const state = getState();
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
  const filesystem = createFilesystem(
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
  const shell = createTerminalSession({
    filesystem,
    labels,
    cwd: state.cwd || directoryPath(state.category),
    readFile: async (file) => file.content,
  });
  function fileAlias(input, tokens) {
    if (!['cat', 'vi', 'vim', 'view'].includes(tokens[0]) || tokens.length !== 2) return input;
    const id = tokens[1].replace(/\.url$/i, '').toUpperCase();
    const record = records.find((r) => r.recordId === id);
    return record ? `${tokens[0]} ${recordPath(record)}` : input;
  }
  return {
    get prompt() {
      return shell.prompt;
    },
    async sync(state) {
      await shell.execute(`cd ${state.cwd || directoryPath(state.category)}`);
    },
    async execute(input) {
      let tokens;
      try {
        tokens = parseCommand(input);
      } catch {
        return { lines: [labels.syntax] };
      }
      const [command, ...args] = tokens;
      if (!command) return { lines: [] };
      if (tools && ['files', 'graph'].includes(command)) {
        const record = args[0]
          ? records.find((r) => r.recordId === args[0].toUpperCase())
          : undefined;
        if (args.length && (command === 'files' || !record)) return { lines: [labels.usage] };
        tools.open(command, record?.recordId);
        return { lines: [command], prompt: shell.prompt };
      }
      if (
        personal &&
        ['topic', 'add', 'node', 'link', 'edit', 'remove', 'export', 'import', 'local'].includes(
          command
        )
      )
        return personal.execute(command, args);
      if (command === 'help')
        return {
          lines: [
            labels.help,
            COMMAND_HELP,
            'vim <file> · view <file> · open [AF-id] · close · minimize · maximize · restore',
            'search <text> · random · download [AF-id] · whoami',
            'files · graph [AF-id] · local (personal knowledge commands)',
          ],
        };
      if (WINDOW_COMMANDS.includes(command) && !args.length) {
        const result = await windowCommands?.command(command);
        return { ...result, prompt: shell.prompt };
      }
      if (FILE_COMMANDS.has(command)) {
        const result = await shell.execute(fileAlias(input, tokens));
        if (command === 'cd' && !result.lines?.length) {
          const category = shell.cwd.startsWith('/home')
            ? `user-${shell.cwd.startsWith('/home/user/') ? shell.cwd.slice('/home/user/'.length) : ''}`
            : shell.cwd.startsWith(DL_DATA_ROOT + '/')
              ? shell.cwd.slice(DL_DATA_ROOT.length + 1)
              : '';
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
      const result = runCommand(records, getState(), input);
      if (!result.error) {
        if (['open', 'random'].includes(command))
          windowCommands?.reveal(
            records.find((record) => record.recordId === result.state.currentId)
          );
        if (result.state.category !== getState().category || command === 'browse')
          await shell.execute(`cd ${directoryPath(result.state.category)}`);
        onState({ ...result.state, cwd: shell.cwd });
      }
      const text = result.count
        ? `${result.output} ${labels.results}`
        : labels[result.output] || result.output;
      return {
        clear: result.clear,
        lines: result.clear ? [] : [text, ...(result.download ? [result.download] : [])],
        prompt: shell.prompt,
      };
    },
    completion(input) {
      return completeInput(input, {
        commands: [
          ...new Set([
            ...FILE_COMMANDS,
            ...WINDOW_COMMANDS,
            'files',
            'graph',
            'help',
            'search',
            'random',
            'download',
            'whoami',
            'local',
            'topic',
            'add',
            'node',
            'link',
            'edit',
            'remove',
            'import',
            'export',
          ]),
        ],
        records: activeRecords(records, getState().currentId),
        filesystem,
        cwd: shell.cwd,
      });
    },
    complete(input) {
      return this.completion(input).input;
    },
  };
}
