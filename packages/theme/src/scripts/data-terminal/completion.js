// Completion only inspects the application's virtual filesystem and indexed IDs.
export function completeInput(
  input,
  { commands, records, searchFiles = [], files = [], filesystem, cwd }
) {
  let candidates = [];
  if (!input.includes(' ')) candidates = commands.filter((command) => command.startsWith(input));
  else {
    const match = /^(\S+)\s+([^"']*)$/.exec(input);
    if (!match) return { input, candidates };
    const [, command, prefix] = match;
    if (['open', 'download', 'graph'].includes(command)) {
      const start = prefix.toLowerCase();
      candidates = records
        .filter((record) => command !== 'download' || record.downloadUrl)
        .map((record) => record.recordId)
        .filter((name) => name.toLowerCase().startsWith(start))
        .map((name) => `${command} ${name}`);
    } else if (['ls', 'cd', 'cat', 'vi', 'vim', 'view'].includes(command)) {
      const slash = prefix.lastIndexOf('/');
      const directory = slash < 0 ? '.' : prefix.slice(0, slash + 1);
      try {
        candidates = filesystem
          .list(directory, cwd)
          .filter(
            (node) =>
              node.path
                .split('/')
                .at(-1)
                .startsWith(prefix.slice(slash + 1)) &&
              (command !== 'cd' || node.type === 'directory')
          )
          .map((node) => {
            const path =
              prefix.slice(0, slash + 1) +
              node.path.split('/').at(-1) +
              (node.type === 'directory' ? '/' : '');
            return `${command} ${/\s/.test(path) ? JSON.stringify(path) : path}`;
          });
      } catch {
        /* An invalid virtual path has no completions. */
      }
    }
    if (['search', 'open', 'vi', 'vim', 'view', 'cat'].includes(command))
      for (const name of command === 'search' ? searchFiles : files)
        if (name.toLowerCase().startsWith(prefix.toLowerCase()))
          candidates.push(command + ' ' + name);
  }
  candidates = [...new Set(candidates)].sort();
  if (!candidates.length) return { input, candidates };
  let common = candidates[0];
  for (const candidate of candidates)
    while (!candidate.startsWith(common)) common = common.slice(0, -1);
  return { input: common.length >= input.length ? common : input, candidates };
}
