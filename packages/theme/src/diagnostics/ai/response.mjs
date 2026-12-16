// Keep the expected media types independent of the build's header generator.
const EXPECTED_TYPES = {
  html: 'text/html',
  md: 'text/markdown',
  txt: 'text/plain',
  rss: 'application/rss+xml',
  xml: 'application/xml',
  json: 'application/json',
  js: 'text/javascript',
};

const ALLOWED_ALTERNATIVES = {
  js: ['application/javascript'],
  rss: ['text/xml', 'application/xml'],
  xml: ['text/xml'],
};

const NO_INDEX = /\b(?:noindex|none)\b/i;

export function excludesIndexing(page) {
  return page
    .querySelectorAll('meta[name=robots]')
    .some((meta) => NO_INDEX.test(meta.getAttribute('content')));
}

export function validateResource(data, { link, kind, live }, report) {
  const { type, robots } = data;
  const body = new TextDecoder('utf-8', { fatal: true }).decode(data.bytes);
  if (!body.trim()) {
    throw new Error('Empty resource');
  }
  if (kind !== 'html' && /^\s*(?:<!doctype html|<html\b)/i.test(body)) {
    throw new Error('HTML fallback or challenge instead of ' + kind);
  }
  if (kind === 'html' && NO_INDEX.test(robots)) {
    report.error(link, 'X-Robots-Tag excludes this page');
  }
  checkContentType(type, { link, kind, live }, report);
  return body;
}

function checkContentType(type, { link, kind, live }, report) {
  const charset = type.match(/;\s*charset\s*=\s*["']?([^;"'\s]+)/i)?.[1];
  if (charset && !/^utf-?8$/i.test(charset)) {
    report.error(link, 'Unexpected charset: ' + charset);
  }
  if ((live || type) && !matchesContentType(type, kind)) {
    report.error(
      link,
      'Expected ' + EXPECTED_TYPES[kind] + ', received ' + (type || 'no Content-Type')
    );
  }
  if (kind !== 'js' && kind !== 'json' && !charset) {
    report.warn(link, live ? 'Missing UTF-8 charset' : 'No UTF-8 rule in dist/_headers');
  }
}

function matchesContentType(type, kind) {
  if (type.includes(',')) {
    return false;
  }
  const actual = type.split(';')[0].trim().toLowerCase();
  return actual === EXPECTED_TYPES[kind] || ALLOWED_ALTERNATIVES[kind]?.includes(actual);
}
