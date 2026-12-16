import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import matter from './parse-frontmatter.mjs';

const EXCLUDE_PREFIXES = [
  'acceptance-results/',
  'src/content/blog/',
  'src/content/fragments/',
  'src/content/dl-data/',
  'public/images/',
  '.cursor/workflows/',
  '.cursor/skills/',
  '.git/',
  'node_modules/',
  'dist/',
];
const SIDECAR_ELIGIBLE_DOCS = new Set([
  'README.md',
  'README.zh-CN.md',
  'README.ja.md',
  'README.es.md',
  'README.ko.md',
  'README.pt-BR.md',
  'README.de.md',
  'README.ru.md',
  'README.zh-Hant.md',
  'packages/theme/README.md',
]);

export function listDocuments(root) {
  const files = [];
  walk(root, root, files);
  return files.sort();
}

export function resolveDocMetadata(root, file) {
  const text = readFileSync(join(root, file), 'utf8');
  const parsedFrontmatter = parseDocFrontmatter(file, text);
  if (parsedFrontmatter.ok) {
    return { ok: true, data: parsedFrontmatter.data, source: 'frontmatter' };
  }

  if (parsedFrontmatter.reason !== 'missing-frontmatter') {
    return parsedFrontmatter;
  }

  const parsedSidecar = parseSidecarMetadata(root, file);
  if (parsedSidecar.reason === 'missing-sidecar') {
    return { ok: false, reason: 'missing-metadata' };
  }
  return parsedSidecar;
}

function walk(root, dir, out) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules') {
      continue;
    }
    const abs = join(dir, name);
    const rel = relative(root, abs).replaceAll('\\', '/');
    if (EXCLUDE_PREFIXES.some((prefix) => rel.startsWith(prefix))) {
      continue;
    }
    const st = statSync(abs);
    if (st.isDirectory()) {
      walk(root, abs, out);
      continue;
    }
    if (!rel.endsWith('.md') && !rel.endsWith('.mdc')) {
      continue;
    }
    out.push(rel);
  }
}

function parseDocFrontmatter(file, text) {
  try {
    const parsed = matter(text);
    if (!parsed.matter || Object.keys(parsed.data).length === 0) {
      return { ok: false, reason: 'missing-frontmatter' };
    }
    return { ok: true, data: parsed.data };
  } catch (error) {
    return {
      ok: false,
      reason: 'parse-error',
      error: error instanceof Error ? error.message : String(error),
      file,
    };
  }
}

function getSidecarPath(file) {
  if (!SIDECAR_ELIGIBLE_DOCS.has(file)) {
    return null;
  }
  return file.replace(/\.md$/u, '.meta.yaml');
}

function parseSidecarMetadata(root, file) {
  const sidecarPath = getSidecarPath(file);
  if (!sidecarPath || !existsSync(join(root, sidecarPath))) {
    return { ok: false, reason: 'missing-sidecar' };
  }

  try {
    const sidecarText = readFileSync(join(root, sidecarPath), 'utf8');
    const parsed = matter(`---\n${sidecarText}\n---`);
    if (!parsed.data || Object.keys(parsed.data).length === 0) {
      return { ok: false, reason: 'empty-sidecar', file: sidecarPath };
    }
    return { ok: true, data: parsed.data, source: sidecarPath };
  } catch (error) {
    return {
      ok: false,
      reason: 'sidecar-parse-error',
      error: error instanceof Error ? error.message : String(error),
      file: sidecarPath,
    };
  }
}
