import { parse } from 'node-html-parser';

export function fragmentText(html) {
  const root = parse(html, { blockTextElements: { script: true, style: true } });
  root
    .querySelectorAll('script, style, template, iframe, object, [aria-hidden="true"]')
    .forEach((node) => node.remove());
  const code = root.querySelector('pre')?.text.trim();
  const alt = root
    .querySelectorAll('img')
    .map((img) => img.getAttribute('alt')?.trim())
    .find(Boolean);
  root.querySelectorAll('pre, img').forEach((node) => node.remove());
  const text = root.structuredText.trim() || alt || code || '';
  return text.replace(/[ \t]+/gu, ' ').replace(/\s*\n\s*/gu, '\n');
}

export function boundedExcerpt(value) {
  const chars = [];
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(
    value
  )) {
    if (chars.length === 160) {
      return chars.slice(0, 159).join('').trimEnd() + '…';
    }
    chars.push(segment);
  }
  return value;
}
