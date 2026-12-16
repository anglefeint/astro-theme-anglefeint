import { collectImports, collectReferences } from './config-split-imports.mjs';

export const splitMarker = '// anglefeint: config-split v1';
const fields = new Set(['site', 'analytics', 'theme', 'social', 'i18n', 'aiReadableContent']);

// Parse with the project's TypeScript without evaluating user configuration.
export function analyzeConfig(ts, source, filename) {
  const sf = parseSource(ts, source, filename);
  const { imports, bindings } = collectImports(ts, sf);
  const declaration = findConfig(ts, sf);
  const object = configObject(ts, declaration, bindings);
  if (alreadySplit(ts, object, bindings, source.startsWith(splitMarker))) {
    return null;
  }
  checkStatements(ts, sf, declaration);
  const top = properties(ts, object);
  if (top.some((property) => !fields.has(property.name))) {
    throw new Error('Unknown top-level configuration fields need manual migration.');
  }
  // Reject unsafe values before planning any output, even for fields kept in the entry.
  for (const property of top) {
    collectReferences(ts, property.value, bindings);
  }
  return { object, top, imports, bindings };
}

export function properties(ts, node) {
  if (!ts.isObjectLiteralExpression(node)) {
    return null;
  }
  const seen = new Set();
  return [...node.properties].map((p) => {
    if (!ts.isPropertyAssignment(p) || ts.isComputedPropertyName(p.name)) {
      throw new Error(
        'Spreads, shorthand properties, methods and computed keys need manual migration.'
      );
    }
    const name = p.name.text;
    if (seen.has(name)) {
      throw new Error(`Duplicate configuration key: ${name}`);
    }
    seen.add(name);
    return { name, node: p, value: p.initializer };
  });
}

function parseSource(ts, source, filename) {
  const sf = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const diagnostics =
    ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
      reportDiagnostics: true,
    }).diagnostics || [];
  if (diagnostics.some((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error)) {
    throw new Error('Cannot split a configuration with syntax errors.');
  }

  return sf;
}

function findConfig(ts, sf) {
  return sf.statements
    .filter(ts.isVariableStatement)
    .flatMap((s) => [...s.declarationList.declarations])
    .find((d) => d.name.getText(sf) === 'THEME_CONFIG');
}

function configObject(ts, declaration, bindings) {
  const call = declaration?.initializer;
  if (
    !call ||
    !ts.isCallExpression(call) ||
    call.arguments.length !== 1 ||
    !ts.isIdentifier(call.expression)
  ) {
    throw new Error('Expected export const THEME_CONFIG = defineThemeConfig({ ... }).');
  }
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
  ) {
    throw new Error('The configuration factory must be an imported defineThemeConfig.');
  }
  const object = call.arguments[0];
  if (!ts.isObjectLiteralExpression(object)) {
    throw new Error('Only a direct configuration object can be split automatically.');
  }

  return object;
}

function alreadySplit(ts, object, bindings, marked) {
  if (!object.properties.length) {
    return false;
  }
  return object.properties.every((property) => {
    if (ts.isShorthandPropertyAssignment(property)) {
      const statement = bindings.get(property.name.text);
      return statement?.moduleSpecifier.text.startsWith('./settings/');
    }
    return (
      marked && ts.isPropertyAssignment(property) && property.name.text === 'aiReadableContent'
    );
  });
}

function checkStatements(ts, sf, declaration) {
  for (const statement of sf.statements) {
    if (
      ts.isImportDeclaration(statement) ||
      ts.isExportDeclaration(statement) ||
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) ||
      ts.isEmptyStatement(statement)
    ) {
      continue;
    }
    if (
      ts.isVariableStatement(statement) &&
      statement.declarationList.declarations.length === 1 &&
      statement.declarationList.declarations[0] === declaration
    ) {
      continue;
    }
    throw new Error(
      'This file contains custom declarations or executable statements. Keep it unchanged and split those dependencies manually.'
    );
  }
}
