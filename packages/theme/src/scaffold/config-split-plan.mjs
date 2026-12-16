import { analyzeConfig, properties, splitMarker } from './config-split-ast.mjs';
import { importsFor } from './config-split-imports.mjs';

const themeFiles = new Map([
  ['music', 'music'],
  ['dlData', 'dl-data'],
]);
const entryModules = [
  ['./settings/site', ['site', 'analytics']],
  ['./settings/theme', ['theme']],
  ['./settings/social', ['social']],
  ['./settings/locales', ['i18n']],
];

export function planConfigSplit(ts, source, filename) {
  const config = analyzeConfig(ts, source, filename);
  if (!config) {
    return { already: true, files: new Map() };
  }
  const { top, object, imports, bindings } = config;
  const files = new Map();
  const emit = createEmitter(files, { ts, imports, bindings, filename });

  const grouped = top.filter((property) => ['site', 'analytics'].includes(property.name));
  if (grouped.length) {
    emit('src/settings/site.ts', grouped.map(rawEntry));
  }
  const social = top.find((property) => property.name === 'social');
  if (social) {
    emit('src/settings/social.ts', [rawEntry(social)]);
  }
  const theme = top.find((property) => property.name === 'theme');
  if (theme) {
    planTheme(ts, theme, emit);
  }
  const i18n = top.find((property) => property.name === 'i18n');
  if (i18n) {
    planLocales(ts, i18n, emit, bindings);
  }
  files.set('src/site.config.ts', composeEntry(source, object, top, bindings));
  return { already: false, files };
}

function createEmitter(files, context) {
  return function emit(destination, entries, extraImports = []) {
    const headers = importsFor(context, destination, entries);
    files.set(
      destination,
      [
        ...headers,
        ...extraImports,
        '',
        ...entries.map((e) => `${e.comment || ''}export const ${e.name} = ${e.text};`),
        '',
      ].join('\n')
    );
  };
}

function rawEntry(property) {
  return {
    name: property.name,
    comment: comment(property.node),
    text: property.value.getText(),
    nodes: [property.value],
  };
}

function comment(node) {
  const leading = node.getFullText().slice(0, node.getLeadingTriviaWidth()).trim();
  return leading ? leading + '\n' : '';
}

function planTheme(ts, theme, emit) {
  const parts = properties(ts, theme.value);
  if (!parts) {
    emit('src/settings/theme.ts', [rawEntry(theme)]);
    return;
  }
  const imports = [];
  const replacements = new Map();
  for (const part of parts) {
    const file = themeFiles.get(part.name);
    if (!file) {
      continue;
    }
    emit(`src/settings/${file}.ts`, [rawEntry(part)]);
    imports.push(`import { ${part.name} } from './${file}';`);
    replacements.set(part.name, part.name);
  }
  emit('src/settings/theme.ts', [objectEntry(theme, parts, replacements)], imports);
}

function planLocales(ts, i18n, emit, bindings) {
  const parts = properties(ts, i18n.value);
  const locales = parts?.find((part) => part.name === 'locales');
  const languages = locales && properties(ts, locales.value);
  if (!languages) {
    emit('src/settings/locales/index.ts', [rawEntry(i18n)]);
    return;
  }

  const localeImports = [];
  const pairs = [];
  let index = 0;
  for (const language of languages) {
    while (bindings.has(`locale${index}`)) {
      index++;
    }
    if (!/^[a-z]{2,3}(?:-[a-z0-9]+)?$/.test(language.name)) {
      throw new Error(`Invalid locale filename: ${language.name}`);
    }
    emit(`src/settings/locales/${language.name}.ts`, [
      { name: 'locale', text: language.value.getText(), nodes: [language.value] },
    ]);
    localeImports.push(`import { locale as locale${index} } from './${language.name}';`);
    pairs.push(`${JSON.stringify(language.name)}: locale${index}`);
    index++;
  }

  const replacements = new Map([['locales', `locales: {\n${pairs.join(',\n')}\n}`]]);
  emit('src/settings/locales/index.ts', [objectEntry(i18n, parts, replacements)], localeImports);
}

function objectEntry(property, parts, replacements) {
  const nodes = [];
  const fields = [];
  for (const part of parts) {
    if (replacements.has(part.name)) {
      fields.push(replacements.get(part.name));
    } else {
      fields.push(part.node.getFullText().trim());
      nodes.push(part.value);
    }
  }
  return {
    name: property.name,
    comment: comment(property.node),
    text: `{\n${fields.join(',\n')}\n}`,
    nodes,
  };
}

function composeEntry(source, object, top, bindings) {
  const moved = top.filter((p) => p.name !== 'aiReadableContent');
  for (const property of moved) {
    if (bindings.has(property.name)) {
      throw new Error(`Imported binding conflicts with generated entry: ${property.name}`);
    }
  }
  if (!moved.length) {
    throw new Error('There are no supported fields to split.');
  }
  const entryImports = [];

  for (const [file, names] of entryModules) {
    const fields = moved.filter((property) => names.includes(property.name));
    if (fields.length) {
      entryImports.push(`import { ${fields.map((p) => p.name).join(', ')} } from '${file}';`);
    }
  }
  // Existing imports/exports and surrounding comments stay in the original entry.
  const replacement =
    '{\n' +
    top
      .map((p) => (p.name === 'aiReadableContent' ? p.node.getFullText().trim() : p.name))
      .join(',\n') +
    '\n}';
  const entry = source.slice(0, object.getStart()) + replacement + source.slice(object.end);

  return [splitMarker, ...entryImports, entry].join('\n');
}
