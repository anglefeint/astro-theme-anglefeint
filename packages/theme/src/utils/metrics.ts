export function extractText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[[^\]]+\]\([^)]+\)/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CJK_CHAR_REGEX = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;

export function countWords(markdown: string): number {
  const text = extractText(markdown);
  if (!text) return 0;
  const cjkMatches = text.match(CJK_CHAR_REGEX) ?? [];
  const nonCjkText = text.replace(CJK_CHAR_REGEX, ' ');
  const nonCjkWords = nonCjkText.split(/\s+/).filter(Boolean);
  return cjkMatches.length + nonCjkWords.length;
}

export function deriveMetrics(words: number) {
  const safeWords = Math.max(words, 1);
  return {
    wordCount: words,
    tokenCount: Math.round(safeWords * 1.3),
  };
}
