import path from 'node:path';

const globals = new Set(['process', 'undefined', 'NaN', 'Infinity']);

export function collectImports(ts, sf) {
  const imports = sf.statements.filter(ts.isImportDeclaration);
  const bindings = new Map();
  for (const statement of imports) {
    const clause = statement.importClause;
    if (!clause) {
      continue;
    }
    if (clause.name) {
      bindings.set(clause.name.text, statement);
    }

    const named = clause.namedBindings;
    if (!named) {
      continue;
    }
    if (ts.isNamespaceImport(named)) {
      bindings.set(named.name.text, statement);
      continue;
    }
    for (const binding of named.elements) {
      bindings.set(binding.name.text, statement);
    }
  }
  return { imports, bindings };
}

// Validation also covers fields that stay in the entry. Only moved values need an import list.
export function collectReferences(ts, node, bindings, used) {
  function visit(child) {
    if (unsafeExpression(ts, child)) {
      throw new Error(
        'Functions, calls, assignments and location-dependent expressions need manual migration.'
      );
    }
    if (ts.isIdentifier(child) && !isPropertyName(ts, child)) {
      if (bindings.has(child.text)) {
        used?.add(child.text);
      } else if (!globals.has(child.text)) {
        throw new Error(`Cannot safely move local binding: ${child.text}`);
      }
    }
    ts.forEachChild(child, visit);
  }
  visit(node);
}

export function importsFor({ ts, imports, bindings, filename }, destination, entries) {
  const needed = new Set();
  for (const entry of entries) {
    for (const node of entry.nodes) {
      collectReferences(ts, node, bindings, needed);
    }
  }
  for (const entry of entries) {
    if (needed.has(entry.name)) {
      throw new Error(`Imported binding conflicts with generated export: ${entry.name}`);
    }
  }
  const statements = new Set();
  for (const name of needed) {
    statements.add(bindings.get(name));
  }
  // Preserve source order and copy each declaration only once.
  return imports
    .filter((statement) => statements.has(statement))
    .map((statement) => relocate(statement, filename, destination));
}

function unsafeExpression(ts, child) {
  return (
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
  );
}

function isPropertyName(ts, child) {
  const parent = child.parent;
  return (
    (ts.isPropertyAssignment(parent) && parent.name === child) ||
    (ts.isPropertyAccessExpression(parent) && parent.name === child) ||
    (ts.isQualifiedName(parent) && parent.right === child)
  );
}

function relocate(statement, filename, destination) {
  const specifier = statement.moduleSpecifier.text;
  const raw = statement.getText();
  if (!specifier.startsWith('.')) {
    return raw;
  }
  const sourceDir = path.dirname(filename);
  const targetDir = path.dirname(path.resolve(sourceDir, '..', destination));
  const absolute = path.resolve(sourceDir, specifier);
  let relative = path.relative(targetDir, absolute).split(path.sep).join('/');
  if (!relative.startsWith('.')) {
    relative = './' + relative;
  }
  const start = statement.getStart();
  const begin = statement.moduleSpecifier.getStart() - start;
  const end = statement.moduleSpecifier.end - start;
  return raw.slice(0, begin) + JSON.stringify(relative) + raw.slice(end);
}
