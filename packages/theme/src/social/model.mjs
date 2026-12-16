import { createHash } from 'node:crypto';

export const WIDTH = 1200;
export const HEIGHT = 630;
// Bump when the template, bundled font or encoding changes to invalidate generated URLs.
const TEMPLATE_VERSION = 3;

export function socialKey(data) {
  const { title, author, site, locale, showCredits = true } = data;
  const version =
    data.kind === 'fragment' ? ['fragment-v1', data.text, data.date, data.label] : TEMPLATE_VERSION;
  return createHash('sha256')
    .update(JSON.stringify([version, title, author, site, locale, showCredits]))
    .digest('hex')
    .slice(0, 24);
}

export function socialPath(data, base = '/') {
  return `${base.replace(/\/$/, '')}/_social/${socialKey(data)}.${data.kind === 'fragment' ? 'jpg' : 'png'}`;
}

export function imageData(title, author, site, ...settings) {
  const [locale, showCredits = true] = settings;
  return articleImageData({ title, author, site, locale, showCredits });
}

export function articleImageData({ title, author, site, locale, showCredits = true }) {
  return { title, author, site, locale, showCredits };
}
