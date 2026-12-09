import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import matter from './parse-frontmatter.mjs';
import { metadataStringIssues } from './doc-metadata-fields.mjs';

const ROOT = process.cwd();
const REQUIRED_FIELDS = ['doc_id', 'doc_role', 'doc_scope', 'update_triggers'];
const ARRAY_FIELDS = ['doc_scope', 'update_triggers', 'audience', 'depends_on', 'sync_targets'];
const ALLOWED_DOC_ROLES = new Set([
  'adapter-entry',
  'contributor-guide',
  'internal-guide',
  'localized-user-guide',
  'ops-guide',
  'ops-reference',
  'package-guide',
  'reference',
  'release-policy',
  'runbook',
  'submission-checklist',
  'submission-copy',
  'user-guide',
]);
const ALLOWED_DOC_SCOPES = new Set([
  'adapter-sync',
  'agent-guidance',
  'agent-workflow',
  'architecture',
  'branches',
  'branching',
  'commands',
  'config',
  'contribution',
  'doc-metadata',
  'doc-routing',
  'doc-sync',
  'docs',
  'feature-summary',
  'package',
  'package-install',
  'package-upgrade',
  'package-usage',
  'packaging',
  'release',
  'release-flow',
  'review-checks',
  'risk-areas',
  'routing',
  'screenshots',
  'seo',
  'setup',
  'starter',
  'starter-sync',
  'submission',
  'theme-description',
  'themes',
  'upgrade',
  'validation',
  'visual-system',
  'workflow',
]);
const ALLOWED_UPDATE_TRIGGERS = new Set([
  'adapter-change',
  'architecture-change',
  'branch-change',
  'branch-policy-change',
  'command-change',
  'config-change',
  'doc-process-change',
  'docs-workflow-change',
  'export-change',
  'feature-change',
  'i18n-change',
  'package-change',
  'package-release',
  'release-change',
  'routing-change',
  'script-change',
  'seo-change',
  'submission-change',
  'sync-from-readme-en',
  'theme-naming',
  'validation-change',
  'visual-change',
  'workflow-change',
]);
const ALLOWED_AUDIENCES = new Set(['agent', 'maintainer', 'user']);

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

const EXCLUDE_FILES = new Set([]);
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

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules') continue;
    const abs = join(dir, name);
    const rel = relative(ROOT, abs).replaceAll('\\', '/');
    if (EXCLUDE_PREFIXES.some((prefix) => rel.startsWith(prefix))) continue;
    const st = statSync(abs);
    if (st.isDirectory()) {
      walk(abs, out);
      continue;
    }
    if (!rel.endsWith('.md') && !rel.endsWith('.mdc')) continue;
    if (EXCLUDE_FILES.has(rel)) continue;
    out.push(rel);
  }
  return out;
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
  if (!SIDECAR_ELIGIBLE_DOCS.has(file)) return null;
  return file.replace(/\.md$/u, '.meta.yaml');
}

function parseSidecarMetadata(file) {
  const sidecarPath = getSidecarPath(file);
  if (!sidecarPath || !existsSync(join(ROOT, sidecarPath))) {
    return { ok: false, reason: 'missing-sidecar' };
  }

  try {
    const sidecarText = readFileSync(sidecarPath, 'utf8');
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

function resolveDocMetadata(file, text) {
  const parsedFrontmatter = parseDocFrontmatter(file, text);
  if (parsedFrontmatter.ok) {
    return { ok: true, data: parsedFrontmatter.data, source: 'frontmatter' };
  }

  if (parsedFrontmatter.reason !== 'missing-frontmatter') {
    return parsedFrontmatter;
  }

  const parsedSidecar = parseSidecarMetadata(file);
  if (parsedSidecar.ok) {
    return parsedSidecar;
  }

  if (parsedSidecar.reason === 'sidecar-parse-error' || parsedSidecar.reason === 'empty-sidecar') {
    return parsedSidecar;
  }

  return { ok: false, reason: 'missing-metadata' };
}

function getBranchName() {
  const r = spawnSync('git', ['branch', '--show-current'], { encoding: 'utf8' });
  if (r.status !== 0) return 'unknown';
  return r.stdout.trim() || 'unknown';
}

function validateReadmeBranchPolicy(files, branch) {
  const issues = [];
  const readmes = files.filter((f) => /^README(\..+)?\.md$/.test(f) || f === 'README.md');
  for (const file of readmes) {
    const text = readFileSync(file, 'utf8');
    if (!text.includes('#starter')) {
      issues.push(`${file}: missing '#starter' template install reference`);
    }
    if (!text.includes('npx @anglefeint/astro-theme@latest upgrade')) {
      issues.push(
        `${file}: missing integration upgrade command 'npx @anglefeint/astro-theme@latest upgrade'`
      );
    }

    const wrongNpm =
      /npm create astro@latest -- --template anglefeint\/astro-theme-anglefeint(?!#starter)/.test(
        text
      );
    const wrongPnpm =
      /pnpm create astro@latest --template anglefeint\/astro-theme-anglefeint(?!#starter)/.test(
        text
      );
    if (wrongNpm || wrongPnpm) {
      issues.push(`${file}: contains template install command without '#starter'`);
    }
  }

  if (branch === 'starter') {
    const policyFile = 'docs/BRANCH_POLICY.md';
    try {
      const policy = readFileSync(policyFile, 'utf8');
      if (!policy.includes('starter')) {
        issues.push(`${policyFile}: missing starter branch policy details`);
      }
    } catch {
      issues.push(`${policyFile}: missing file`);
    }
  }
  return issues;
}

function main() {
  const files = walk(ROOT).sort();
  const missingMetadata = [];
  const parseErrors = [];
  const missingFields = [];
  const wrongTypeFields = [];
  const duplicateDocIds = [];
  const invalidFieldValues = [];
  const invalidRelations = [];
  const docIdToFile = new Map();

  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const metadata = resolveDocMetadata(file, text);
    if (!metadata.ok) {
      if (metadata.reason === 'missing-metadata') {
        missingMetadata.push(file);
      } else {
        parseErrors.push(`${file}: ${metadata.error}`);
      }
      continue;
    }
    const parsed = metadata.data;
    if (!parsed || typeof parsed !== 'object') {
      missingMetadata.push(file);
      continue;
    }

    const docId = parsed.doc_id;
    wrongTypeFields.push(...metadataStringIssues(parsed).map((issue) => `${file}: ${issue}`));
    if (typeof docId === 'string' && docId.trim() !== '') {
      const existingFile = docIdToFile.get(docId);
      if (existingFile && existingFile !== file) {
        duplicateDocIds.push(
          `${file}: duplicate doc_id '${docId}' already used by ${existingFile}`
        );
      } else {
        docIdToFile.set(docId, file);
      }
    }

    for (const field of REQUIRED_FIELDS) {
      if (!(field in parsed) || parsed[field] === '' || parsed[field] === undefined) {
        missingFields.push(`${file}: missing field '${field}'`);
      }
    }
    for (const field of ARRAY_FIELDS) {
      const value = parsed[field];
      if (value !== undefined && !Array.isArray(value)) {
        wrongTypeFields.push(`${file}: field '${field}' should be an array, got '${typeof value}'`);
      }
    }

    if (parsed.source_of_truth !== undefined && typeof parsed.source_of_truth !== 'boolean') {
      wrongTypeFields.push(
        `${file}: field 'source_of_truth' should be a boolean, got '${typeof parsed.source_of_truth}'`
      );
    }

    if (
      parsed.doc_role !== undefined &&
      typeof parsed.doc_role === 'string' &&
      !ALLOWED_DOC_ROLES.has(parsed.doc_role)
    ) {
      invalidFieldValues.push(`${file}: invalid doc_role '${parsed.doc_role}'`);
    }

    if (Array.isArray(parsed.doc_scope)) {
      for (const value of parsed.doc_scope) {
        if (typeof value !== 'string' || !ALLOWED_DOC_SCOPES.has(value)) {
          invalidFieldValues.push(`${file}: invalid doc_scope value '${String(value)}'`);
        }
      }
    }

    if (Array.isArray(parsed.update_triggers)) {
      for (const value of parsed.update_triggers) {
        if (typeof value !== 'string' || !ALLOWED_UPDATE_TRIGGERS.has(value)) {
          invalidFieldValues.push(`${file}: invalid update_triggers value '${String(value)}'`);
        }
      }
    }

    if (Array.isArray(parsed.audience)) {
      for (const value of parsed.audience) {
        if (typeof value !== 'string' || !ALLOWED_AUDIENCES.has(value)) {
          invalidFieldValues.push(`${file}: invalid audience value '${String(value)}'`);
        }
      }
    }

    for (const relationField of ['depends_on', 'sync_targets']) {
      const values = parsed[relationField];
      if (!Array.isArray(values)) continue;
      for (const value of values) {
        if (typeof value !== 'string' || value.trim() === '') {
          invalidRelations.push(
            `${file}: field '${relationField}' contains non-string relation value`
          );
          continue;
        }
        const target = value.replaceAll('\\', '/');
        if (!existsSync(join(ROOT, target))) {
          invalidRelations.push(
            `${file}: field '${relationField}' references missing path '${value}'`
          );
        }
      }
    }
  }

  const branch = getBranchName();
  const branchPolicyIssues = validateReadmeBranchPolicy(files, branch);

  const hasError =
    missingMetadata.length > 0 ||
    parseErrors.length > 0 ||
    missingFields.length > 0 ||
    wrongTypeFields.length > 0 ||
    duplicateDocIds.length > 0 ||
    invalidFieldValues.length > 0 ||
    invalidRelations.length > 0 ||
    branchPolicyIssues.length > 0;

  if (!hasError) {
    console.log(`Doc metadata validation passed on branch '${branch}'.`);
    console.log(`Scanned ${files.length} markdown files.`);
    return;
  }

  console.error(`Doc metadata validation failed on branch '${branch}'.`);
  if (missingMetadata.length) {
    console.error('\nMissing metadata:');
    for (const item of missingMetadata) console.error(`- ${item}`);
  }
  if (parseErrors.length) {
    console.error('\nFrontmatter parse errors:');
    for (const item of parseErrors) console.error(`- ${item}`);
  }
  if (missingFields.length) {
    console.error('\nMissing required fields:');
    for (const item of missingFields) console.error(`- ${item}`);
  }
  if (wrongTypeFields.length) {
    console.error('\nWrong field format:');
    for (const item of wrongTypeFields) console.error(`- ${item}`);
  }
  if (duplicateDocIds.length) {
    console.error('\nDuplicate doc_id values:');
    for (const item of duplicateDocIds) console.error(`- ${item}`);
  }
  if (invalidFieldValues.length) {
    console.error('\nInvalid metadata values:');
    for (const item of invalidFieldValues) console.error(`- ${item}`);
  }
  if (invalidRelations.length) {
    console.error('\nInvalid metadata relations:');
    for (const item of invalidRelations) console.error(`- ${item}`);
  }
  if (branchPolicyIssues.length) {
    console.error('\nBranch policy issues:');
    for (const item of branchPolicyIssues) console.error(`- ${item}`);
  }
  process.exit(1);
}

main();
