import { createFilesystem } from '../terminal/filesystem.js';
import { createTerminalSession } from '../terminal/session.js';
import { parseCommand, COMMAND_HELP } from '../terminal/commands.js';
import { runCommand } from './model.js';

const FILE_COMMANDS = new Set(['ls', 'cd', 'pwd', 'cat', 'vi', 'vim', 'view', 'clear']);
export const WINDOW_COMMANDS = ['open', 'close', 'minimize', 'maximize', 'restore'];
export const archivePath = (record) => `/archives/${record.category}/${record.recordId}.url`;

// The actual About shell engine, supplied with DL Data's own read-only link files.
export function createDataTerminalSession({
  records,
  labels,
  getState,
  onState,
  windowCommands,
  tools,
}) {
  const state = getState();
  const filesystem = createFilesystem([
    { path: '/archives', type: 'directory' },
    ...records.map((record) => ({
      path: archivePath(record),
      type: 'file',
      title: record.title,
      content: `[InternetShortcut]\nURL=${record.previewUrl || record.sourceUrl}\n`,
    })),
  ]);
  const shell = createTerminalSession({
    filesystem,
    labels,
    cwd: state.cwd || `/archives${state.category ? `/${state.category}` : ''}`,
    readFile: async (file) => file.content,
  });
  function fileAlias(input, tokens) {
    if (!['cat', 'vi', 'vim', 'view'].includes(tokens[0]) || tokens.length !== 2) return input;
    const id = tokens[1].replace(/\.url$/i, '').toUpperCase();
    const record = records.find((r) => r.recordId === id);
    return record ? `${tokens[0]} ${archivePath(record)}` : input;
  }
  return {
    get prompt() {
      return shell.prompt;
    },
    async sync(state) {
      await shell.execute(
        `cd ${state.cwd || `/archives${state.category ? `/${state.category}` : ''}`}`
      );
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
      if (command === 'help')
        return {
          lines: [
            labels.help,
            COMMAND_HELP,
            'vim <file> · view <file> · open [AF-id] · close · minimize · maximize · restore',
            'search <text> · random · download [AF-id] · whoami',
            'files · graph [AF-id]',
          ],
        };
      if (WINDOW_COMMANDS.includes(command) && !args.length) {
        const result = await windowCommands?.command(command);
        return { ...result, prompt: shell.prompt };
      }
      if (FILE_COMMANDS.has(command)) {
        const result = await shell.execute(fileAlias(input, tokens));
        if (command === 'cd' && !result.lines?.length) {
          const category = shell.cwd.startsWith('/archives/')
            ? shell.cwd.slice('/archives/'.length)
            : '';
          onState({ ...getState(), mode: 'browse', query: '', category, cwd: shell.cwd });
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
          await shell.execute(
            `cd /archives${result.state.category ? `/${result.state.category}` : ''}`
          );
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
    complete(input) {
      if (!input.includes(' ')) {
        const matches = [
          ...new Set([
            ...FILE_COMMANDS,
            ...WINDOW_COMMANDS,
            'files',
            'graph',
            'help',
            'clear',
            'search',
            'random',
            'download',
            'whoami',
          ]),
        ].filter((c) => c.startsWith(input));
        return matches.length === 1 ? matches[0] : input;
      }
      return shell.complete(input);
    },
  };
}
