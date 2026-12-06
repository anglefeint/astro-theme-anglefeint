import { parse } from 'node-html-parser';

/** Feed owns priority; only its first image is an eager candidate. */
export function fragmentFeedHtml(html: string, firstImage: boolean) {
  const root = parse(html);
  const images = root.querySelectorAll('img');
  images.forEach((image, index) => {
    const eager = firstImage && index === 0;
    image.setAttribute('loading', eager ? 'eager' : 'lazy');
    image.setAttribute('fetchpriority', eager ? 'high' : 'auto');
    image.setAttribute('decoding', 'async');
  });
  return { html: root.toString(), hasImage: images.length > 0 };
}

/** Metadata is derived from the same rendered content, including untitled notes. */
export function fragmentMetadata(html: string, title: string | undefined, fallback: string) {
  const root = parse(html);
  root.querySelectorAll('script, style, [aria-hidden="true"]').forEach((node) => node.remove());
  const text = root.structuredText.replace(/\s+/g, ' ').trim();
  const shorten = (value: string, limit: number) => {
    const chars = Array.from(value);
    return chars.length > limit
      ? `${chars
          .slice(0, limit - 1)
          .join('')
          .trimEnd()}…`
      : value;
  };
  return {
    title: title?.trim() || shorten(text, 64) || fallback,
    description: shorten(text, 160) || title?.trim() || fallback,
  };
}
