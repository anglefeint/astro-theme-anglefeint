import assert from 'node:assert/strict';

// NUL delimiters preserve literal filenames. Rename/copy records carry the destination first.
export const statusArgs = Object.freeze([
  'status',
  '--porcelain=v1',
  '-z',
  '--untracked-files=all',
]);

export function parseGitStatus(status) {
  const records = status.split('\0');
  const files = [];
  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    if (!record) {
      continue;
    }
    assert(record.length > 3 && record[2] === ' ', 'Malformed Git status');
    const item = { status: record.slice(0, 2), path: record.slice(3) };
    if (/[RC]/.test(item.status)) {
      assert(records[i + 1], 'Missing rename source');
      item.previousPath = records[++i];
    }
    files.push(item);
  }
  return files;
}

export function changedPaths(files) {
  return files.flatMap((file) => [file.path, ...(file.previousPath ? [file.previousPath] : [])]);
}
