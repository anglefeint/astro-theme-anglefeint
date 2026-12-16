import { load } from 'js-yaml';

export function frontmatter(text, file) {
  const normalized = text.replace(/^\uFEFF/, '');
  if (!/^---[ \t]*\r?\n/.test(normalized)) {
    return {};
  }
  const rest = normalized.slice(normalized.indexOf('\n') + 1);
  const closing = /^(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/m.exec(rest);
  if (!closing) {
    throw new Error(`[covers] Unclosed frontmatter: ${file}`);
  }
  return load(rest.slice(0, closing.index)) ?? {};
}
