import path from 'node:path';

// Only move declarations whose bindings and evaluation context are understood.
// TypeScript is supplied by the user's installed project, not a vendor fork.
export function planConfigSplit(ts, source, filename) {
  const sf = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const diagnostics =
    ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
      reportDiagnostics: true,
    }).diagnostics || [];
  if (diagnostics.some((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error))
    throw new Error('Cannot split a configuration with syntax errors.');
  const imports = sf.statements.filter(ts.isImportDeclaration);
  const bindings = new Map();
  for (const statement of imports) {
    const clause = statement.importClause;
    if (!clause) continue;
    if (clause.name) bindings.set(clause.name.text, statement);
    if (clause.namedBindings) {
      if (ts.isNamespaceImport(clause.namedBindings))
        bindings.set(clause.namedBindings.name.text, statement);
      else
        for (const binding of clause.namedBindings.elements)
          bindings.set(binding.name.text, statement);
    }
  }
  const declaration = sf.statements
    .filter(ts.isVariableStatement)
    .flatMap((s) => [...s.declarationList.declarations])
    .find((d) => d.name.getText(sf) === 'THEME_CONFIG');
  const call = declaration?.initializer;
  if (
    !call ||
    !ts.isCallExpression(call) ||
    call.arguments.length !== 1 ||
    !ts.isIdentifier(call.expression)
  )
    throw new Error('Expected export const THEME_CONFIG = defineThemeConfig({ ... }).');
  const factory = bindings.get(call.expression.text);
  const named = factory?.importClause?.namedBindings;
  if (
    !named ||
    !ts.isNamedImports(named) ||
    !named.elements.some(
      (e) =>
        e.name.text === call.expression.text &&
        (e.propertyName?.text || e.name.text) === 'defineThemeConfig'
    )
  )
    throw new Error('The configuration factory must be an imported defineThemeConfig.');
  const object = call.arguments[0];
  if (!ts.isObjectLiteralExpression(object))
    throw new Error('Only a direct configuration object can be split automatically.');
  const moduleName = (statement) => statement.moduleSpecifier.text;
  const isSettingsImport = (name) =>
    bindings.has(name) && /^\.\/settings\//.test(moduleName(bindings.get(name)));
  if (
    object.properties.length &&
    object.properties.every(
      (p) =>
        (ts.isShorthandPropertyAssignment(p) && isSettingsImport(p.name.text)) ||
        (source.startsWith('// anglefeint: config-split v1') &&
          ts.isPropertyAssignment(p) &&
          p.name.text === 'aiReadableContent')
    )
  )
    return { already: true, files: new Map() };
  for (const statement of sf.statements) {
    if (
      ts.isImportDeclaration(statement) ||
      ts.isExportDeclaration(statement) ||
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) ||
      ts.isEmptyStatement(statement)
    )
      continue;
    if (
      ts.isVariableStatement(statement) &&
      statement.declarationList.declarations.length === 1 &&
      statement.declarationList.declarations[0] === declaration
    )
      continue;
    throw new Error(
      'This file contains custom declarations or executable statements. Keep it unchanged and split those dependencies manually.'
    );
  }
  function properties(node) {
    if (!ts.isObjectLiteralExpression(node)) return null;
    const seen = new Set();
    return [...node.properties].map((p) => {
      if (!ts.isPropertyAssignment(p) || ts.isComputedPropertyName(p.name))
        throw new Error(
          'Spreads, shorthand properties, methods and computed keys need manual migration.'
        );
      const name = p.name.text;
      if (seen.has(name)) throw new Error(`Duplicate configuration key: ${name}`);
      seen.add(name);
      return { name, node: p, value: p.initializer };
    });
  }
  const top = properties(object);
  if (
    top.some(
      (p) => !['site', 'analytics', 'theme', 'social', 'i18n', 'aiReadableContent'].includes(p.name)
    )
  )
    throw new Error('Unknown top-level configuration fields need manual migration.');
  const globals = new Set(['process', 'undefined', 'NaN', 'Infinity']);
  function references(node) {
    const used = new Set();
    const walk = (child) => {
      if (
        ts.isMetaProperty(child) ||
        ts.isFunctionLike(child) ||
        ts.isCallExpression(child) ||
        ts.isNewExpression(child) ||
        ts.isTaggedTemplateExpression(child) ||
        ts.isAwaitExpression(child) ||
        (ts.isBinaryExpression(child) &&
          child.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
          child.operatorToken.kind <= ts.SyntaxKind.LastAssignment) ||
        (ts.isPrefixUnaryExpression(child) &&
          [ts.SyntaxKind.PlusPlusToken, ts.SyntaxKind.MinusMinusToken].includes(child.operator)) ||
        ts.isPostfixUnaryExpression(child)
      )
        throw new Error(
          'Functions, calls, assignments and location-dependent expressions need manual migration.'
        );
      if (ts.isIdentifier(child)) {
        const parent = child.parent;
        const isKey =
          (ts.isPropertyAssignment(parent) && parent.name === child) ||
          (ts.isPropertyAccessExpression(parent) && parent.name === child) ||
          (ts.isQualifiedName(parent) && parent.right === child);
        if (!isKey) {
          if (bindings.has(child.text)) used.add(child.text);
          else if (!globals.has(child.text))
            throw new Error(`Cannot safely move local binding: ${child.text}`);
        }
      }
      ts.forEachChild(child, walk);
    };
    walk(node);
    return used;
  }
  // Check the entire input before creating any plan, including values kept in the entry.
  for (const property of top) references(property.value);
  const files = new Map();
  function importFor(statement, destination) {
    const specifier = moduleName(statement);
    if (!specifier.startsWith('.')) return statement.getText(sf);
    const absolute = path.resolve(path.dirname(filename), specifier);
    let relative = path
      .relative(path.dirname(path.resolve(path.dirname(filename), '..', destination)), absolute)
      .split(path.sep)
      .join('/');
    if (!relative.startsWith('.')) relative = './' + relative;
    const raw = statement.getText(sf);
    const begin = statement.moduleSpecifier.getStart(sf) - statement.getStart(sf);
    const end = statement.moduleSpecifier.end - statement.getStart(sf);
    return raw.slice(0, begin) + JSON.stringify(relative) + raw.slice(end);
  }
  function emit(destination, entries, extraImports = []) {
    const needed = new Set(entries.flatMap((e) => e.nodes.flatMap((n) => [...references(n)])));
    for (const entry of entries)
      if (needed.has(entry.name))
        throw new Error(`Imported binding conflicts with generated export: ${entry.name}`);
    const headers = imports
      .filter((s) => [...needed].some((name) => bindings.get(name) === s))
      .map((s) => importFor(s, destination));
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
  }
  const comment = (node) => {
    const leading = source.slice(node.pos, node.getStart(sf)).trim();
    return leading ? leading + '\n' : '';
  };
  const rawEntry = (p) => ({
    name: p.name,
    comment: comment(p.node),
    text: p.value.getText(sf),
    nodes: [p.value],
  });
  const grouped = top.filter((p) => ['site', 'analytics'].includes(p.name));
  if (grouped.length) emit('src/settings/site.ts', grouped.map(rawEntry));
  const social = top.find((p) => p.name === 'social');
  if (social) emit('src/settings/social.ts', [rawEntry(social)]);
  const theme = top.find((p) => p.name === 'theme');
  if (theme) {
    const parts = properties(theme.value);
    const children = parts?.filter((p) => ['music', 'dlData'].includes(p.name)) || [];
    for (const p of children)
      emit(`src/settings/${p.name === 'music' ? 'music' : 'dl-data'}.ts`, [rawEntry(p)]);
    if (parts) {
      const rest = parts.filter((p) => !children.includes(p));
      emit(
        'src/settings/theme.ts',
        [
          {
            name: 'theme',
            comment: comment(theme.node),
            text:
              '{\n' +
              parts
                .map((p) => (children.includes(p) ? p.name : p.node.getFullText(sf).trim()))
                .join(',\n') +
              '\n}',
            nodes: rest.map((p) => p.value),
          },
        ],
        children.map(
          (p) => `import { ${p.name} } from './${p.name === 'music' ? 'music' : 'dl-data'}';`
        )
      );
    } else emit('src/settings/theme.ts', [rawEntry(theme)]);
  }
  const i18n = top.find((p) => p.name === 'i18n');
  if (i18n) {
    const parts = properties(i18n.value);
    const locales = parts?.find((p) => p.name === 'locales');
    const languages = locales && properties(locales.value);
    if (languages) {
      const localeImports = [];
      const pairs = [];
      for (const [index, language] of languages.entries()) {
        if (!/^[a-z]{2,3}(?:-[a-z0-9]+)?$/.test(language.name))
          throw new Error(`Invalid locale filename: ${language.name}`);
        emit(`src/settings/locales/${language.name}.ts`, [
          { name: 'locale', text: language.value.getText(sf), nodes: [language.value] },
        ]);
        localeImports.push(`import { locale as locale${index} } from './${language.name}';`);
        pairs.push(`${JSON.stringify(language.name)}: locale${index}`);
      }
      const rest = parts.filter((p) => p !== locales);
      emit(
        'src/settings/locales/index.ts',
        [
          {
            name: 'i18n',
            comment: comment(i18n.node),
            text:
              '{\n' +
              parts
                .map((p) =>
                  p === locales
                    ? `locales: {\n${pairs.join(',\n')}\n}`
                    : p.node.getFullText(sf).trim()
                )
                .join(',\n') +
              '\n}',
            nodes: rest.map((p) => p.value),
          },
        ],
        localeImports
      );
    } else emit('src/settings/locales/index.ts', [rawEntry(i18n)]);
  }
  const moved = top.filter((p) => p.name !== 'aiReadableContent');
  for (const property of moved)
    if (bindings.has(property.name))
      throw new Error(`Imported binding conflicts with generated entry: ${property.name}`);
  if (!moved.length) throw new Error('There are no supported fields to split.');
  const entryImports = [];
  for (const [file, fields] of [
    ['./settings/site', moved.filter((p) => ['site', 'analytics'].includes(p.name))],
    ['./settings/theme', moved.filter((p) => p.name === 'theme')],
    ['./settings/social', moved.filter((p) => p.name === 'social')],
    ['./settings/locales', moved.filter((p) => p.name === 'i18n')],
  ])
    if (fields.length)
      entryImports.push(`import { ${fields.map((p) => p.name).join(', ')} } from '${file}';`);
  // Existing imports/exports and surrounding comments stay in the original entry.
  const replacement =
    '{\n' +
    top
      .map((p) => (p.name === 'aiReadableContent' ? p.node.getFullText(sf).trim() : p.name))
      .join(',\n') +
    '\n}';
  const entry = source.slice(0, object.getStart(sf)) + replacement + source.slice(object.end);
  files.set(
    'src/site.config.ts',
    '// anglefeint: config-split v1\n' + entryImports.join('\n') + '\n' + entry
  );
  return { already: false, files };
}
