import { normalizePath } from './filesystem.js';
import { parseCommand, COMMAND_HELP } from './commands.js';

const fileCommands = ['cat', 'vi', 'vim', 'view'];
const listFlags = ['-l', '-a', '-la', '-al'];
export function createTerminalSession({ filesystem, cwd = '/', readFile, labels }) {
  let current = filesystem.get(cwd)?.type === 'directory' ? normalizePath(cwd) : '/';
  const home = current;

  function message(key, value = '') {
    return (labels[key] || key).replace('{value}', value);
  }
  return {
    get cwd() {
      return current;
    },
    get prompt() {
      return `${current} $ `;
    },
    async execute(input) {
      let tokens;
      try {
        tokens = parseCommand(input);
      } catch {
        return { lines: [message('syntax')] };
      }
      const [command, ...args] = tokens;
      if (!command) {
        return { lines: [] };
      }
      if (command === 'help') {
        return { lines: [labels.help, COMMAND_HELP] };
      }
      if (command === 'clear') {
        return { clear: true, lines: [] };
      }
      if (command === 'pwd') {
        return { lines: [current] };
      }

      return executePath(command, args);
    },
    complete(input) {
      return completePath(filesystem, current, input);
    },
  };

  function executePath(command, args) {
    const target = resolveTarget(command, args, home, message);
    if ('error' in target) {
      return { lines: [target.error] };
    }
    const { value } = target;
    let node;
    try {
      node = filesystem.get(value, current);
    } catch {
      /* Invalid virtual path. */
    }
    if (!node) {
      return { lines: [message('notFound', value)] };
    }
    if (command === 'cd') {
      if (node.type !== 'directory') {
        return { lines: [message('notDirectory', value)] };
      }
      current = node.path;
      return { lines: [] };
    }
    if (command === 'ls') {
      const nodes = node.type === 'directory' ? filesystem.list(node.path) : [node];

      return { lines: nodes.length ? formatListing(nodes, args) : [labels.empty] };
    }
    return openFile({ command, node, value }, readFile, message);
  }
}

async function openFile({ command, node, value }, readFile, message) {
  if (node.type !== 'file') {
    return { lines: [message('isDirectory', value)] };
  }
  try {
    const content = await readFile(node);
    if (command === 'cat') {
      return { lines: content.split(/\r?\n/u) };
    }
    return { lines: [], reader: { ...node, content } };
  } catch (error) {
    return { lines: [message(error.message === 'tooLarge' ? 'tooLarge' : 'failed', value)] };
  }
}

function resolveTarget(command, args, home, message) {
  const fileCommand = fileCommands.includes(command);
  if (!fileCommand && command !== 'ls' && command !== 'cd') {
    return { error: message('unknown', command) };
  }
  const paths = command === 'ls' ? args.filter((arg) => !listFlags.includes(arg)) : args;
  if (paths.length > 1 || (fileCommand && paths.length !== 1)) {
    const usage = fileCommand ? '<file>' : '[path]';
    return { error: message('usage', command + ' ' + usage) };
  }

  const value = paths[0] ?? (command === 'cd' ? home : '.');
  return { value };
}

function formatListing(nodes, args) {
  const long = args.some((arg) => ['-l', '-la', '-al'].includes(arg));
  return nodes.map((item) => {
    const directory = item.type === 'directory';
    const name = item.path.split('/').at(-1) + (directory ? '/' : '');
    if (!long) {
      return name;
    }
    return (directory ? 'd ' : '- ') + name;
  });
}

function completePath(filesystem, current, input) {
  const match = /^(ls|cd|cat|vi|vim|view)\s+([^"']*)$/u.exec(input);
  if (!match) {
    return input;
  }
  const prefix = match[2];
  const slash = prefix.lastIndexOf('/');
  const directory = slash < 0 ? '.' : prefix.slice(0, slash + 1);
  let nodes;
  try {
    nodes = filesystem.list(directory, current);
  } catch {
    return input;
  }

  const partial = prefix.slice(slash + 1);
  const matches = nodes.filter(
    (node) =>
      node.path.split('/').at(-1).startsWith(partial) &&
      (match[1] !== 'cd' || node.type === 'directory')
  );
  if (matches.length !== 1) {
    return input;
  }
  const name =
    prefix.slice(0, slash + 1) +
    matches[0].path.split('/').at(-1) +
    (matches[0].type === 'directory' ? '/' : '');
  return `${match[1]} ${/\s/u.test(name) ? JSON.stringify(name) : name}`;
}
