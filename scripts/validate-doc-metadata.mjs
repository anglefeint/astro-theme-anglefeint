import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { listDocuments, resolveDocMetadata } from './doc-discovery.mjs';
import { metadataArrayIssues, metadataStringIssues } from './doc-metadata-fields.mjs';

const ROOT = process.cwd();
const REQUIRED_FIELDS = ['doc_id', 'doc_role', 'doc_scope', 'update_triggers'];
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

const issueTitles = {
  missingMetadata: 'Missing metadata',
  parseErrors: 'Frontmatter parse errors',
  missingFields: 'Missing required fields',
  wrongTypeFields: 'Wrong field format',
  duplicateDocIds: 'Duplicate doc_id values',
  invalidFieldValues: 'Invalid metadata values',
  invalidRelations: 'Invalid metadata relations',
  branchPolicyIssues: 'Branch policy issues',
};
function main() {
  const files = listDocuments(ROOT);

  const issues = Object.fromEntries(Object.keys(issueTitles).map((key) => [key, []]));
  const docIdToFile = new Map();
  for (const file of files) {
    checkDocument(file, docIdToFile, issues);
  }
  const branch = getBranchName();
  issues.branchPolicyIssues = validateReadmeBranchPolicy(files, branch);
  if (!Object.values(issues).some((items) => items.length)) {
    console.log(`Doc metadata validation passed on branch '${branch}'.`);
    console.log(`Scanned ${files.length} markdown files.`);
    return;
  }

  console.error(`Doc metadata validation failed on branch '${branch}'.`);

  for (const [key, title] of Object.entries(issueTitles)) {
    if (!issues[key].length) {
      continue;
    }
    console.error('\n' + title + ':');
    for (const item of issues[key]) {
      console.error('- ' + item);
    }
  }
  process.exit(1);
}

function checkDocument(file, docIdToFile, issues) {
  const { missingMetadata, parseErrors, wrongTypeFields, duplicateDocIds } = issues;
  const metadata = resolveDocMetadata(ROOT, file);
  if (!metadata.ok) {
    if (metadata.reason === 'missing-metadata') {
      missingMetadata.push(file);
    } else {
      parseErrors.push(`${file}: ${metadata.error ?? metadata.reason}`);
    }
    return;
  }
  const parsed = metadata.data;
  if (!parsed || typeof parsed !== 'object') {
    missingMetadata.push(file);
    return;
  }

  const docId = parsed.doc_id;
  wrongTypeFields.push(...metadataStringIssues(parsed).map((issue) => `${file}: ${issue}`));
  if (typeof docId === 'string' && docId.trim() !== '') {
    const existingFile = docIdToFile.get(docId);
    if (existingFile && existingFile !== file) {
      duplicateDocIds.push(`${file}: duplicate doc_id '${docId}' already used by ${existingFile}`);
    } else {
      docIdToFile.set(docId, file);
    }
  }

  checkFields(file, parsed, issues);
  checkValues(file, parsed, issues.invalidFieldValues);
  checkRelations(file, parsed, issues.invalidRelations);
}
function checkFields(file, parsed, { missingFields, wrongTypeFields }) {
  for (const field of REQUIRED_FIELDS) {
    if (!(field in parsed) || parsed[field] === '' || parsed[field] === undefined) {
      missingFields.push(`${file}: missing field '${field}'`);
    }
  }
  wrongTypeFields.push(...metadataArrayIssues(parsed).map((issue) => file + ': ' + issue));
  if (parsed.source_of_truth !== undefined && typeof parsed.source_of_truth !== 'boolean') {
    wrongTypeFields.push(
      `${file}: field 'source_of_truth' should be a boolean, got '${typeof parsed.source_of_truth}'`
    );
  }
}
function checkValues(file, parsed, invalidFieldValues) {
  if (
    parsed.doc_role !== undefined &&
    typeof parsed.doc_role === 'string' &&
    !ALLOWED_DOC_ROLES.has(parsed.doc_role)
  ) {
    invalidFieldValues.push(`${file}: invalid doc_role '${parsed.doc_role}'`);
  }

  for (const [key, allowed] of [
    ['doc_scope', ALLOWED_DOC_SCOPES],
    ['update_triggers', ALLOWED_UPDATE_TRIGGERS],
    ['audience', ALLOWED_AUDIENCES],
  ]) {
    if (!Array.isArray(parsed[key])) {
      continue;
    }
    for (const value of parsed[key]) {
      if (!allowed.has(value)) {
        invalidFieldValues.push(`${file}: invalid ${key} value '${String(value)}'`);
      }
    }
  }
}
function checkRelations(file, parsed, invalidRelations) {
  for (const relationField of ['depends_on', 'sync_targets']) {
    const values = parsed[relationField];
    if (!Array.isArray(values)) {
      continue;
    }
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

function getBranchName() {
  const r = spawnSync('git', ['branch', '--show-current'], { encoding: 'utf8' });
  if (r.status !== 0) {
    return 'unknown';
  }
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

main();
