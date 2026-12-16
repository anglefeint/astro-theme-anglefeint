import { URL } from 'node:url';
import { createRequire } from 'node:module';
import { lstat, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { isDeepStrictEqual } from 'node:util';
import { applyConfigPlan } from './config-transaction.mjs';
import { loadProjectModule } from './project-config.mjs';
import { expandTopics } from '../project/dl-topics.mjs';
import { validateKnowledge } from '../scripts/data-terminal/atlas/knowledge.js';
import { normalizeDataTerminal } from '../project/dl-data.mjs';

export const DATA_INIT_USAGE = 'Usage: astro-theme data init [--dry-run]';
const seeds = ['intelligence', 'cypherpunk', 'cyberpunk', 'communist-espionage'];

export async function initData({
  root = process.cwd(),
  dryRun = false,
  log = console.log,
  load = loadProjectModule,
} = {}) {
  root = path.resolve(root);

  const ts = loadTypeScript(root);
  await checkDirectories(root);
  const target = await locate(ts, root);
  const { relativeEntry, source, topics } = target;
  const plan = await collectSeeds(root, target, log);
  const { files, additions } = plan;
  if (!files.size) {
    log('[data init] All starter topic files already exist. Nothing changed.');
    return { changed: false, files: [] };
  }
  if (!topics) {
    await guardLegacy(root, normalizeDataTerminal());
  }
  log(
    `[data init] ${additions.map((item) => item.title).join(' / ')} (${additions.flatMap((item) => item.records).length} records)`
  );

  files.set(relativeEntry, insertTopics(target, plan));
  return applyConfigPlan({
    root,
    relativeEntry,
    source,
    files,
    dryRun,
    log,
    load,
    command: 'data init',
    async preflight(before) {
      const current = before.theme.dlData;
      await guardLegacy(root, current);
      const combined = [...(current.topics ?? []), ...additions];
      const {
        records,
        atlas,
        knowledge: [knowledge],
      } = expandTopics(combined, current.unlisted);
      validateKnowledge(records, knowledge.entities, knowledge.relations, atlas);
      if (new Set(atlas.map((t) => t.category)).size !== atlas.length) {
        throw new Error('Conflicting DL Data categories.');
      }
    },
    verify(before, after) {
      const original = before.theme.dlData;
      const expected = normalizeDataTerminal({
        ...original,
        topics: [...(original.topics ?? []), ...additions],
      });
      if (!isDeepStrictEqual(after, { ...before, theme: { ...before.theme, dlData: expected } })) {
        throw new Error('Unexpected changes to resolved site settings.');
      }
      if (!expected.enabled) {
        log('[data init] DL Data remains disabled. Set enabled to true to show it.');
      }
    },
  });
}

function loadTypeScript(root) {
  const require = createRequire(path.join(root, 'package.json'));
  try {
    require.resolve('@anglefeint/astro-theme/runtime/dl-topics.mjs');
  } catch {
    throw new Error(
      'Upgrade the installed @anglefeint/astro-theme to a version supporting JSON topics before running data init.'
    );
  }
  let ts;
  try {
    ts = require('typescript');
  } catch {
    throw new Error(
      'Install this project’s dependencies including TypeScript before running data init.'
    );
  }

  return ts;
}
async function checkDirectories(root) {
  for (const dir of ['src', 'src/settings', 'src/settings/dl-data']) {
    const info = await stat(path.join(root, dir));
    if (info && !info.isDirectory()) {
      throw new Error(`Expected a real directory: ${dir}`);
    }
  }
}
async function collectSeeds(root, { relativeEntry, source }, log) {
  const files = new Map(),
    imports = [],
    names = [],
    additions = [];
  for (const seed of seeds) {
    const file = `src/settings/dl-data/${seed}.json`;
    if (await stat(path.join(root, file))) {
      log(`[data init] Keep existing ${file}`);
      continue;
    }
    const text = await readFile(new URL(`./data/${seed}.json`, import.meta.url), 'utf8');
    const name =
      'dl' +
      seed
        .split('-')
        .map((s) => s[0].toUpperCase() + s.slice(1))
        .join('');
    if (new RegExp(`\\b${name}\\b`).test(source)) {
      throw new Error(`Binding already exists: ${name}`);
    }
    const specifier = './' + path.posix.relative(path.posix.dirname(relativeEntry), file);
    imports.push(`import ${name} from '${specifier}';`);
    names.push(name);
    files.set(file, text);
    additions.push(JSON.parse(text));
  }

  return { files, imports, names, additions };
}
function insertTopics({ topics, data, theme, config, source, sf }, { names, imports }) {
  const target = topics ?? data ?? theme ?? config;
  const entries = topics ? target.elements : target.properties;
  let value = names.join(', ');
  if (!topics) {
    value = `topics: [${value}]`;
  }
  if (!data) {
    value = `dlData: { ${value} }`;
  }
  if (!theme) {
    value = `theme: { ${value} }`;
  }
  const offset = target.end - 1;
  const needsComma = entries.length && !entries.hasTrailingComma;
  const insert = needsComma ? entries.end : offset;
  const separator = needsComma ? ', ' : ' ';
  const updated = source.slice(0, insert) + separator + value + ' ' + source.slice(insert);
  const start = sf.statements[0].getStart(sf);

  return updated.slice(0, start) + imports.join('\n') + '\n' + updated.slice(start);
}
function unsupported() {
  throw new Error(
    'Cannot safely edit this configuration. Use literal theme, dlData and topics settings or the standard settings imports.'
  );
}
async function stat(file) {
  try {
    return await lstat(file);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}

// Follow only the standard local bindings. Never execute project code during preview.
async function locate(ts, root) {
  let relativeEntry, source, sf;
  async function declaration(file, name) {
    relativeEntry = file;
    const full = path.join(root, file);
    if (!(await stat(full))?.isFile()) {
      throw new Error(`Expected a regular file: ${file}`);
    }
    source = await readFile(full, 'utf8');
    sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    if (sf.parseDiagnostics.length) {
      unsupported();
    }
    const decl = sf.statements
      .filter(ts.isVariableStatement)
      .flatMap((s) => [...s.declarationList.declarations])
      .find((d) => d.name.getText(sf) === name);
    return decl?.initializer ?? unsupported();
  }
  async function section(object, key) {
    const node = field(ts, object, key);
    if (!node || ts.isObjectLiteralExpression(node)) {
      return node;
    }
    if (!ts.isIdentifier(node)) {
      unsupported();
    }
    const file = 'src/settings/' + (key === 'theme' ? 'theme' : 'dl-data') + '.ts';
    const match = sf.statements.filter(ts.isImportDeclaration).find((s) => {
      const bindings = s.importClause?.namedBindings;
      return (
        bindings &&
        ts.isNamedImports(bindings) &&
        bindings.elements.some(
          (e) => e.name.text === node.text && (e.propertyName ?? e.name).text === key
        )
      );
    });
    if (
      !match ||
      path.posix.join(
        path.posix.dirname(relativeEntry),
        match.moduleSpecifier.text.replace(/\.ts$/, '')
      ) !== file.slice(0, -3)
    ) {
      unsupported();
    }
    return unwrap(ts, await declaration(file, key));
  }
  const call = await declaration('src/site.config.ts', 'THEME_CONFIG');
  if (!ts.isCallExpression(call) || call.arguments.length !== 1) {
    unsupported();
  }
  const config = unwrap(ts, call.arguments[0]);
  const theme = await section(config, 'theme');
  const data = theme && (await section(theme, 'dlData'));
  const topics = data && field(ts, data, 'topics');
  if (topics && !ts.isArrayLiteralExpression(topics)) {
    unsupported();
  }
  return { relativeEntry, source, sf, config, theme, data, topics };
}

async function guardLegacy(root, config) {
  if (config.topics !== undefined) {
    return;
  }
  function legacy() {
    throw new Error(
      'Existing DL Data content or menu detected. Enabling JSON topics would hide it. Migrate your DL Data files first. No files changed.'
    );
  }
  if (config.menu?.length) {
    legacy();
  }
  for (const directory of Object.values(config.content)) {
    const folder = path.resolve(root, directory);
    if (await stat(folder)) {
      if ((await readdir(folder)).some((file) => !file.startsWith('.'))) {
        legacy();
      }
    }
  }
}

function unwrap(ts, node) {
  while (
    ts.isSatisfiesExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isParenthesizedExpression(node)
  ) {
    node = node.expression;
  }
  return node;
}
function field(ts, object, key) {
  if (
    !ts.isObjectLiteralExpression(object) ||
    object.properties.some((p) => !p.name || ts.isComputedPropertyName(p.name))
  ) {
    unsupported();
  }
  const matches = object.properties.filter((p) => p.name.text === key);
  if (matches.length > 1) {
    unsupported();
  }
  const p = matches[0];
  if (!p) {
    return;
  }
  if (ts.isShorthandPropertyAssignment(p)) {
    return p.name;
  }
  if (!ts.isPropertyAssignment(p)) {
    unsupported();
  }
  return unwrap(ts, p.initializer);
}
