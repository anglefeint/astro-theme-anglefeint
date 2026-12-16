import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { validateResource } from './response.mjs';
import { parseHeaders } from '../../hosting/headers.mjs';

const MAX_BYTES = 16 * 1024 * 1024;

export async function createReader({ site, dir, live, timeoutMs, maxRequests }, report) {
  const base = new URL(site);
  if (!/^https?:$/.test(base.protocol) || base.username || base.password) {
    throw new Error('Expected a public HTTP(S) site URL without credentials');
  }

  const load = live ? (url) => download(url, timeoutMs) : await localReader(dir);
  return readResource.bind(null, { base, load, live, maxRequests, report });
}

async function readResource({ base, load, live, maxRequests, report }, link, kind) {
  const url = new URL(link, base);
  if (url.origin !== base.origin || url.username || url.password || url.search || url.hash) {
    throw new Error('Expected a same-origin URL without credentials, query or fragment');
  }
  if (report.requests >= maxRequests) {
    throw new Error('Request limit reached. Increase site.aiDiagnostics.maxRequests.');
  }
  report.requests++;

  const data = await load(url);
  return validateResource(data, { link, kind, live }, report);
}

async function localReader(dir) {
  let root;
  try {
    root = await realpath(dir);
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('No dist/ directory. Build the site before running the local diagnostic.');
    }
    throw error;
  }
  let rules = [];
  try {
    rules = parseHeaders(
      new TextDecoder('utf-8', { fatal: true }).decode(await localFile(root, '_headers'))
    );
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
  return readLocal.bind(null, root, rules);
}

async function readLocal(root, rules, url) {
  const relative =
    decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '');
  const headers = rules.filter((rule) => rule.matches(url.pathname));
  const types = headers.flatMap((rule) => rule.fields.get('content-type') || []);
  return {
    bytes: await localFile(root, relative),
    type: types.join(','),
    robots: headers.map((rule) => rule.fields.get('x-robots-tag')).join(','),
  };
}

async function localFile(root, relative) {
  const file = await realpath(path.resolve(root, relative));
  if (!file.startsWith(root + path.sep)) {
    throw new Error('Path outside build directory');
  }
  const info = await stat(file);
  if (!info.isFile() || info.size > MAX_BYTES) {
    throw new Error('Expected a file up to 16 MiB');
  }
  return readFile(file);
}

async function download(url, timeoutMs) {
  const response = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'User-Agent': 'Anglefeint-Doctor (AI readability check)' },
  });
  if (response.status !== 200 || !response.body) {
    await response.body?.cancel();
    throw new Error('HTTP ' + response.status);
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of response.body) {
    total += chunk.length;
    if (total > MAX_BYTES) {
      throw new Error('Resource exceeds 16 MiB');
    }
    chunks.push(chunk);
  }
  return {
    bytes: Buffer.concat(chunks),
    type: response.headers.get('content-type') || '',
    robots: response.headers.get('x-robots-tag'),
  };
}
