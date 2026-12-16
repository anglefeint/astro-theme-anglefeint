import { statusArgs, parseGitStatus, changedPaths } from './git-status.mjs';
// One reviewed preparation bundle. Observational only: never stages or grants approval.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, realpath, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { promisify } from 'node:util';
import { checkStarterStatic } from './starter-static.mjs';
import { planNpmTools } from './release-tool-plan.mjs';

const exec = promisify(execFile);

// First match wins. Starter templates must precede the general scripts rule.
const scopeGroups = [
  [/^packages\/theme\/src\//, 'package-runtime'],
  [/^tests\//, 'tests'],
  [/^src\/content\//, 'demo-content'],
  [/^scripts\/starter-templates\//, 'starter-templates'],
  [/^(?:scripts|tools)\//, 'maintainer-tools'],
  [/^(?:docs\/|README|CHANGELOG|UPGRADING|AGENTS|CLAUDE)/, 'documentation'],
  [/^(?:package(?:-lock)?\.json|packages\/theme\/package\.json)$/, 'package-metadata'],
];

export function parseScope(status) {
  const files = parseGitStatus(status);
  for (const item of files) {
    item.group = scopeGroups.find(([pattern]) => pattern.test(item.path))?.[1] ?? 'review-other';
  }
  return files;
}

export async function prepareRelease(
  options,
  { root = process.cwd(), capture, staticCheck = checkStarterStatic, suggestDocs } = {}
) {
  root = await realpath(root);
  capture ??= async (args) =>
    (await exec('git', args, { cwd: root, maxBuffer: 8 * 1024 * 1024 })).stdout;
  const [branch, head, status] = await Promise.all([
    capture(['branch', '--show-current']),
    capture(['rev-parse', 'HEAD']),
    capture(statusArgs),
  ]);
  assert.equal(branch.trim(), 'main', 'Prepare the release on main.');
  const ledger = await checkReleaseFiles(root, options.version);
  const text = await readMessage(root, options['message-file']);
  const staticResult = await staticCheck({ root });
  const files = parseScope(status);
  const counts = {};
  for (const file of files) {
    counts[file.group] = (counts[file.group] ?? 0) + 1;
  }
  const evidence = path.join(root, 'acceptance-results');
  await capture(['check-ignore', '--no-index', path.join(evidence, 'release-prepare-probe')]);
  await mkdir(evidence, { recursive: true });
  const directory = await mkdtemp(path.join(evidence, 'release-prepare-'));
  const docInputs = changedPaths(files);
  const inputFile = path.join(directory, 'doc-inputs.json');
  await writeFile(inputFile, JSON.stringify(docInputs, null, 2) + '\n');
  suggestDocs ??= async () =>
    (
      await exec(
        process.execPath,
        [path.join(root, 'scripts/suggest-doc-updates.mjs'), '--files-from', inputFile],
        { cwd: root, maxBuffer: 8 * 1024 * 1024 }
      )
    ).stdout;
  const suggestions = await suggestDocs(docInputs);
  const plan = [
    'starter static distribution before expensive checks',
    ...planNpmTools([
      ...options.checks.filter((name) => name !== 'starter-static-check'),
      'npm-delivery',
    ]),
  ];
  const commandArgs = [
    'source',
    '--version',
    options.version,
    '--message-file',
    path.relative(root, path.join(directory, 'commit-message.txt')).split(path.sep).join('/'),
    ...options.checks.flatMap((x) => ['--check', x]),
    ...options.testFiles.flatMap((x) => ['--test', x]),
  ];
  const report = {
    schema: 1,
    observationalOnly: true,
    grantsApproval: false,
    skipsValidation: false,
    version: options.version,
    head: head.trim(),
    createdAt: new Date().toISOString(),
    counts,
    files,
    staticResult,
    documents: ['CHANGELOG.md', ledger],
    plan,
    sourceArgs: commandArgs,
    reviewOther: files.filter((x) => x.group === 'review-other').map((x) => x.path),
  };
  await Promise.all([
    writeFile(path.join(directory, 'scope.json'), JSON.stringify(report, null, 2) + '\n'),
    writeFile(path.join(directory, 'commit-message.txt'), text),
    writeFile(path.join(directory, 'plan.json'), JSON.stringify(commandArgs, null, 2) + '\n'),
    writeFile(path.join(directory, 'doc-suggestions.txt'), suggestions),
  ]);
  return { directory, counts, reviewOther: report.reviewOther, sourceArgs: commandArgs };
}

async function checkReleaseFiles(root, version) {
  const pkg = JSON.parse(await readFile(path.join(root, 'packages/theme/package.json'), 'utf8'));
  assert.equal(pkg.version, version, 'Prepare the intended package version first.');
  const lock = JSON.parse(await readFile(path.join(root, 'package-lock.json'), 'utf8'));
  assert.equal(
    lock.packages?.['packages/theme']?.version,
    version,
    'Package lock version mismatch.'
  );
  const changelog = await readFile(path.join(root, 'CHANGELOG.md'), 'utf8');
  assert(changelog.includes(`## [${version}]`), 'Prepare the versioned changelog first.');
  const ledger = `docs/releases/${version}.md`;
  await readFile(path.join(root, ledger));
  return ledger;
}

async function readMessage(root, filename) {
  const message = await realpath(path.resolve(root, filename));
  const relative = path.relative(root, message);
  assert(
    relative &&
      !relative.startsWith('..') &&
      !path.isAbsolute(relative) &&
      !relative.startsWith('.git' + path.sep),
    'Message file must be inside the workspace.'
  );
  const text = await readFile(message, 'utf8');
  assert(text.trim() && !text.includes('\0'), 'Invalid commit message.');
  return text;
}
