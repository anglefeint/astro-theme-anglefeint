import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function readHeaders(directory) {
  try {
    return await readFile(path.join(directory, '_headers'), 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
    return '';
  }
}

// Keep user-provided rules and comments byte-for-byte.
export async function writeHeaders(directory, existing, additions) {
  if (!additions.length) {
    return;
  }
  const file = path.join(directory, '_headers');
  const gap = existing && (existing.endsWith('\n') ? '\n' : '\n\n');
  await writeFile(file, existing + gap + additions.join('\n\n') + '\n');
}
