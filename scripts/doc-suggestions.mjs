const DOC_HELPERS = new Set([
  'scripts/suggest-doc-updates.mjs',
  'scripts/doc-suggestions.mjs',
  'scripts/doc-discovery.mjs',
  'scripts/doc-metadata-fields.mjs',
  'scripts/parse-frontmatter.mjs',
  'scripts/git-status.mjs',
  'scripts/validate-doc-metadata.mjs',
]);
const WORKFLOW_FILES = new Set([
  'AGENTS.md',
  'CLAUDE.md',
  'docs/AI_WORKFLOW.md',
  'docs/DOC_METADATA_SPEC.md',
  'docs/DOC_SYNC_WORKFLOW.md',
]);

export function suggestDocs(changedFiles, { docs, metadataErrors }) {
  const { inferredScopes, inferredTriggers, reasonsByFile } = inferChanges(changedFiles);
  const { directHits, skipped } = matchDocs(
    docs,
    new Set(changedFiles),
    inferredScopes,
    inferredTriggers
  );
  const propagatedHits = propagateMatches(docs, directHits);
  return {
    changedFiles,
    inferredScopes: [...inferredScopes].sort(),
    inferredTriggers: [...inferredTriggers].sort(),
    fileReasons: Object.fromEntries(reasonsByFile),
    directHits,
    propagatedHits,
    skipped,
    metadataErrors,
  };
}

function inferChanges(changedFiles) {
  const inferredScopes = new Set();
  const inferredTriggers = new Set();
  const reasonsByFile = new Map();

  for (const file of changedFiles) {
    const classified = classifyChangedFile(file);
    for (const scope of classified.scopes) {
      inferredScopes.add(scope);
    }
    for (const trigger of classified.triggers) {
      inferredTriggers.add(trigger);
    }
    if (classified.reasons.length > 0) {
      reasonsByFile.set(file, classified.reasons);
    }
  }
  return { inferredScopes, inferredTriggers, reasonsByFile };
}

function matchDocs(docs, changedDocSet, inferredScopes, inferredTriggers) {
  const directHits = [];
  const skipped = [];
  for (const doc of docs) {
    const hitByPath = changedDocSet.has(doc.file);
    const hitByScope = doc.metadata.doc_scope?.some((scope) => inferredScopes.has(scope));
    const hitByTrigger = doc.metadata.update_triggers?.some((trigger) =>
      inferredTriggers.has(trigger)
    );
    const reason = matchReason(hitByPath, hitByScope, hitByTrigger);
    if (reason) {
      directHits.push({ file: doc.file, reason });
    } else {
      skipped.push({ file: doc.file, reason: 'no matching doc_scope or update_triggers' });
    }
  }
  return { directHits, skipped };
}

function matchReason(path, scope, trigger) {
  if (path) {
    return 'changed doc file';
  }
  if (scope && trigger) {
    return 'doc_scope + update_triggers match inferred changes';
  }
  if (scope) {
    return 'doc_scope matches inferred changes';
  }
  if (trigger) {
    return 'update_triggers match inferred changes';
  }
}

function propagateMatches(docs, directHits) {
  const graph = buildGraph(docs);
  const knownFiles = new Set(docs.map((doc) => doc.file));
  const queue = directHits.map((hit) => hit.file);
  const visited = new Set(queue);
  const propagatedHits = [];
  for (const current of queue) {
    for (const next of graph.get(current) ?? []) {
      if (visited.has(next) || !knownFiles.has(next)) {
        continue;
      }
      visited.add(next);
      queue.push(next);
      propagatedHits.push({ file: next, reason: `propagated from ${current}` });
    }
  }
  return propagatedHits;
}

function buildGraph(docs) {
  const graph = new Map();
  for (const doc of docs) {
    const targets = new Set(graph.get(doc.file) ?? []);
    for (const value of doc.metadata.sync_targets ?? []) {
      targets.add(value);
    }
    graph.set(doc.file, targets);
  }

  for (const doc of docs) {
    for (const dependency of doc.metadata.depends_on ?? []) {
      const next = new Set(graph.get(dependency) ?? []);
      next.add(doc.file);
      graph.set(dependency, next);
    }
  }

  return graph;
}

function classifyChangedFile(file) {
  const scopes = new Set();
  const triggers = new Set();
  const reasons = [];

  classifyDocs(file, mark);
  classifyTooling(file, mark);
  classifyRouting(file, mark);
  classifyThemeAndRelease(file, mark);
  return { scopes, triggers, reasons };

  function mark(nextScopes, nextTriggers, reason) {
    for (const value of nextScopes) {
      scopes.add(value);
    }
    for (const value of nextTriggers) {
      triggers.add(value);
    }
    if (reason) {
      reasons.push(reason);
    }
  }
}

function classifyDocs(file, mark) {
  if (WORKFLOW_FILES.has(file) || file.startsWith('.cursor/rules/')) {
    mark(
      ['doc-sync', 'workflow', 'validation'],
      ['workflow-change', 'doc-process-change', 'docs-workflow-change', 'validation-change'],
      'doc workflow metadata or routing'
    );
  }

  if (file.startsWith('docs/') || file === 'CONTRIBUTING.md' || file === 'UPGRADING.md') {
    mark([], ['doc-process-change'], 'maintained documentation changed');
  }

  if (
    file === 'README.md' ||
    /^README\..+\.md$/u.test(file) ||
    /^README\..+\.meta\.yaml$/u.test(file) ||
    file === 'README.meta.yaml' ||
    file === 'packages/theme/README.md' ||
    file === 'packages/theme/README.meta.yaml'
  ) {
    mark(
      ['setup', 'commands', 'themes', 'config', 'routing', 'package-usage', 'package-upgrade'],
      ['command-change', 'config-change', 'routing-change', 'package-change'],
      'public README surface changed'
    );
  }
}

function classifyTooling(file, mark) {
  if (file === 'package.json') {
    mark(
      ['commands', 'workflow'],
      ['command-change', 'workflow-change'],
      'root command or workflow scripts changed'
    );
  }

  if (file.endsWith('/package.json')) {
    mark(
      ['package', 'package-usage'],
      ['package-change', 'command-change'],
      'package manifest changed'
    );
  }

  const docHelper = DOC_HELPERS.has(file);
  if (docHelper) {
    mark(
      ['doc-sync', 'validation', 'workflow'],
      ['doc-process-change', 'docs-workflow-change', 'validation-change', 'workflow-change'],
      'documentation workflow helper changed'
    );
  }

  if ((file.startsWith('scripts/') && !docHelper) || file.startsWith('tools/maintainer/')) {
    mark(
      ['workflow', 'validation'],
      ['script-change', 'workflow-change'],
      'maintenance or validation script changed'
    );
  }

  if (file === 'scripts/starter-manifest.mjs') {
    mark(
      ['starter-sync', 'starter', 'workflow'],
      ['script-change', 'workflow-change', 'command-change'],
      'starter sync contract changed'
    );
  }

  if (file.startsWith('scripts/adapter-templates/') || file === 'scripts/sync-adapters.mjs') {
    mark(
      ['adapter-sync', 'config', 'workflow'],
      ['adapter-change', 'script-change', 'workflow-change'],
      'adapter sync contract changed'
    );
  }
}

function classifyRouting(file, mark) {
  if (file.startsWith('src/site.config') || file.startsWith('src/config/')) {
    mark(['config'], ['config-change'], 'site config surface changed');
  }

  if (file.startsWith('src/i18n/') || file.startsWith('packages/theme/src/i18n/')) {
    mark(['routing', 'config'], ['i18n-change', 'routing-change'], 'i18n runtime changed');
  }

  if (
    file.startsWith('src/pages/') ||
    file === 'astro.config.mjs' ||
    file === 'packages/theme/src/components/BaseHead.astro'
  ) {
    mark(
      ['architecture', 'routing', 'seo'],
      ['architecture-change', 'routing-change', 'seo-change'],
      'routing or seo surface changed'
    );
  }
}

function classifyThemeAndRelease(file, mark) {
  if (
    file.startsWith('packages/theme/src/layouts/') ||
    file.startsWith('packages/theme/src/components/')
  ) {
    mark(['architecture'], ['architecture-change'], 'layout or shared component changed');
  }

  if (
    file.startsWith('packages/theme/src/styles/') ||
    file.startsWith('src/scripts/') ||
    file.startsWith('packages/theme/src/scripts/')
  ) {
    mark(
      ['visual-system', 'architecture'],
      ['visual-change', 'script-change', 'architecture-change'],
      'visual system or page runtime changed'
    );
  }

  if (file.startsWith('packages/theme/src/') || file === 'packages/theme/package.json') {
    mark(['package'], ['package-change'], 'theme package source changed');
  }

  if (file === 'CHANGELOG.md' || file.startsWith('docs/releases/')) {
    mark(
      ['release', 'package-upgrade', 'docs'],
      ['release-change', 'package-release'],
      'release notes changed'
    );
  }
}
