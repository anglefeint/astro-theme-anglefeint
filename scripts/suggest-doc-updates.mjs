import { listDocuments, resolveDocMetadata } from './doc-discovery.mjs';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { parseGitStatus, statusArgs, changedPaths } from './git-status.mjs';
import { metadataArrayIssues } from './doc-metadata-fields.mjs';
import { suggestDocs } from './doc-suggestions.mjs';

const ROOT = process.cwd();

function main() {
  const { files: argvFiles, json, filesFrom } = parseArgs(process.argv.slice(2));
  const changedFiles = filesFrom || argvFiles.length > 0 ? argvFiles : getChangedFilesFromGit();

  if (changedFiles.length === 0) {
    const message = {
      changedFiles: [],
      inferredScopes: [],
      inferredTriggers: [],
      directHits: [],
      propagatedHits: [],
      skipped: [],
      metadataErrors: [],
      note: 'No changed files detected.',
    };
    if (json) {
      console.log(JSON.stringify(message, null, 2));
    } else {
      console.log('No changed files detected.');
    }
    return;
  }

  const result = suggestDocs(changedFiles, collectDocs());
  printSuggestions(result, json);
}

function normalizePath(value) {
  return value.replaceAll('\\', '/');
}

function parseArgs(argv) {
  const files = [];
  let json = false;
  let filesFrom = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--files-from') {
      const file = argv[++i];
      if (!file) {
        throw new Error('--files-from requires a JSON file.');
      }
      const entries = JSON.parse(readFileSync(file, 'utf8'));
      if (!Array.isArray(entries) || entries.some((entry) => typeof entry !== 'string')) {
        throw new Error('--files-from requires a JSON string array.');
      }
      files.push(...entries);
      filesFrom = true;
      continue;
    }
    if (arg === '--files') {
      const next = argv[i + 1] ?? '';
      files.push(
        ...next
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean)
      );
      i += 1;
      continue;
    }
    files.push(arg);
  }

  return { files: files.map(normalizePath), json, filesFrom };
}

function getChangedFilesFromGit() {
  const result = spawnSync('git', statusArgs, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || 'Failed to read git status.');
  }
  return changedPaths(parseGitStatus(result.stdout));
}

function collectDocs() {
  const files = listDocuments(ROOT);
  const docs = [];
  const metadataErrors = [];

  for (const file of files) {
    const parsed = resolveDocMetadata(ROOT, file);
    if (!parsed.ok) {
      metadataErrors.push({
        file,
        reason: parsed.reason,
        error: parsed.error ?? null,
      });
      continue;
    }
    const issues = metadataArrayIssues(parsed.data);
    if (issues.length) {
      metadataErrors.push({ file, reason: 'invalid-metadata', error: issues.join(', ') });
      continue;
    }
    docs.push({ file, metadata: parsed.data });
  }

  return { docs, metadataErrors };
}

function printSuggestions(result, json) {
  const { changedFiles, directHits, propagatedHits, skipped, metadataErrors } = result;
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log('Changed files:');
  for (const file of changedFiles) {
    console.log(`- ${file}`);
  }

  console.log('\nInferred scopes:');
  for (const scope of result.inferredScopes) {
    console.log(`- ${scope}`);
  }

  console.log('\nInferred triggers:');
  for (const trigger of result.inferredTriggers) {
    console.log(`- ${trigger}`);
  }

  console.log('\nDirect-hit docs:');
  if (directHits.length === 0) {
    console.log('- (none)');
  } else {
    for (const item of directHits) {
      console.log(`- ${item.file}: ${item.reason}`);
    }
  }

  console.log('\nPropagated docs:');
  if (propagatedHits.length === 0) {
    console.log('- (none)');
  } else {
    for (const item of propagatedHits) {
      console.log(`- ${item.file}: ${item.reason}`);
    }
  }

  console.log('\nSkipped docs:');
  for (const item of skipped) {
    console.log(`- ${item.file}: ${item.reason}`);
  }

  if (metadataErrors.length > 0) {
    console.log('\nMetadata errors:');
    for (const item of metadataErrors) {
      console.log(`- ${item.file}: ${item.reason}${item.error ? ` (${item.error})` : ''}`);
    }
  }
}

main();
