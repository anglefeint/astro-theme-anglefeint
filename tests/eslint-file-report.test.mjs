import assert from 'node:assert/strict';
import test from 'node:test';
import { ESLint } from 'eslint';
import { fileReport, measurementRules } from '../tools/eslint/file-report.mjs';

const eslint = new ESLint({ overrideConfig: { rules: measurementRules } });

test('file review excludes blanks and comments and reports independent maxima', async () => {
  const source = [
    '// comment',
    'function longest() {',
    '  return 1;',
    '',
    '}',
    'function branch(x) { return x ? 1 : 0; }',
  ].join('\n');
  const results = await eslint.lintText(source, { filePath: 'example.mjs' });
  assert.match(fileReport(results, true), /4\s+3@2\s+2@6\s+example\.mjs/);
  assert.match(fileReport(results), /Files shown: 0 /);
});

test('file review selects only values strictly above each limit', async () => {
  for (const [atLimit, overLimit] of [
    ['x();\n'.repeat(400), 'x();\n'.repeat(401)],
    [functionBody(78), functionBody(79)],
    [branches(14), branches(15)],
  ]) {
    assert.match(fileReport(await eslint.lintText(atLimit)), /Files shown: 0 /);
    assert.match(fileReport(await eslint.lintText(overLimit)), /Files shown: 1 /);
  }
});

function functionBody(count) {
  return 'function example() {\n' + 'x();\n'.repeat(count) + '}';
}

function branches(count) {
  return 'function example(x) {\n' + 'if (x) { return; }\n'.repeat(count) + '}';
}
