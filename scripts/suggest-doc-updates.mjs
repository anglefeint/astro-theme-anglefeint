import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { currentGuides } from './doc-discovery.mjs';
import { parseGitStatus, statusArgs, changedPaths } from './git-status.mjs';
import { STARTER_CONTENT_MANAGED_FILES, STARTER_SOURCE_OVERRIDES } from './starter-manifest.mjs';

function inputs(args) {
  const paths = [];
  const terms = new Set();
  let explicit = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--json') {
      continue;
    }
    if (arg === '--term') {
      if (!args[++i]) {
        throw new Error('Provide a field, command or identifier after --term');
      }
      terms.add(args[i]);
    } else if (arg === '--files-from') {
      const files = JSON.parse(readFileSync(args[++i], 'utf8'));
      if (!Array.isArray(files) || files.some((file) => typeof file !== 'string')) {
        throw new Error('Expected a JSON array of paths');
      }
      paths.push(...files);
      explicit = true;
    } else {
      paths.push(arg);
      explicit = true;
    }
  }
  if (!explicit && !terms.size) {
    const status = execFileSync('git', statusArgs, {
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
    });
    paths.push(...changedPaths(parseGitStatus(status)));
  }
  return { paths: new Set(paths.map((p) => p.replaceAll('\\', '/').replace(/^\.\//, ''))), terms };
}

// Look at both sides of changes so removed fields remain discoverable.
function changedSettings(paths) {
  const config = [...paths].filter((file) =>
    /^(?:packages\/theme\/src\/project\/(?:defaults|schema)|src\/settings\/[\w-]+)\.ts$/.test(file)
  );
  if (!config.length) {
    return [];
  }
  const patch = execFileSync('git', ['diff', '--no-ext-diff', '-U0', 'HEAD', '--', ...config], {
    encoding: 'utf8',
  });
  return [...patch.matchAll(/^[+-]\s*([a-z]\w*[A-Z]\w*)\??:/gm)].map((match) => match[1]);
}

function references(paths, terms) {
  const files = new Set([...currentGuides(), ...STARTER_CONTENT_MANAGED_FILES]);
  files.delete('CHANGELOG.md');
  const aliases = Object.entries(STARTER_SOURCE_OVERRIDES)
    .filter(([, source]) => paths.has(source))
    .map(([destination]) => destination);
  const needles = [
    ...terms,
    ...aliases,
    ...[...paths].filter((file) => file && !/\.mdc?$/.test(file)),
  ];
  const matches = [];
  for (const file of files) {
    if (!existsSync(file)) {
      continue;
    }
    const text = readFileSync(file, 'utf8');
    const reference = needles.find((term) => term !== file && text.includes(term));
    if (reference) {
      matches.push({ file, reference });
    }
  }
  return matches;
}

function printGroups(matches) {
  const groups = new Map();
  for (const { file, reference } of matches) {
    const group = file
      .replace(/^README(?:\.[\w-]+)?\.md$/, 'README*.md')
      .replace(/^src\/content\/blog\/[^/]+\//, 'src/content/blog/*/');
    const key = `${group} (${reference})`;
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }
  for (const [key, count] of groups) {
    console.log(`- ${key}${count > 1 ? ' × ' + count : ''}`);
  }
}

const args = process.argv.slice(2);
const { paths, terms } = inputs(args);
if (args.every((arg) => arg === '--json') || args.includes('--files-from')) {
  for (const key of changedSettings(paths)) {
    terms.add(key);
  }
}
const changedDocs = [...paths].filter((file) => /\.mdc?$/.test(file));
const matches = paths.size || terms.size ? references(paths, terms) : [];
if (args.includes('--json')) {
  console.log(
    JSON.stringify({ changedFiles: [...paths], terms: [...terms], changedDocs, matches }, null, 2)
  );
} else {
  console.log(
    `${paths.size} changed paths, ${changedDocs.length} edited documents. References to review:`
  );
  printGroups(matches);
  if (!matches.length) {
    console.log(
      'No literal references. Check behavior changes and try --term with the old field or command.'
    );
  }
}
