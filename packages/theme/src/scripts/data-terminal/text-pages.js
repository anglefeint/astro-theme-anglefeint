// Reading segments for continuous texts, never represented as original print pages.
export function paginateText(text, limit = 6000) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error('Invalid segment size');
  }
  const pages = [];
  for (let start = 0; start < text.length;) {
    let end = Math.min(text.length, start + limit);
    if (end < text.length) {
      const paragraph = text.lastIndexOf('\n\n', end - 2);
      const space = text.lastIndexOf(' ', end - 1);
      if (paragraph >= start + limit / 2) {
        end = paragraph + 2;
      } else if (space > start) {
        end = space + 1;
      }
    }
    pages.push(text.slice(start, end));
    start = end;
  }
  return pages.length ? pages : [''];
}
