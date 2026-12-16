import { fileReport, measurementRules } from './file-report.mjs';
import { ESLint } from 'eslint';
import { reviewRules } from './readability.mjs';
import { complexityRules } from './complexity.mjs';

const defaultTargets = ['eslint.config.mjs', '{scripts,packages,src,tests,tools}/**/*.{js,mjs}'];

async function review(args) {
  const byFile = args.includes('--files');
  const targets = args.filter((arg) => arg !== '--files');
  const rules = byFile ? measurementRules : { ...reviewRules, ...complexityRules };
  const eslint = new ESLint({
    fix: false,
    overrideConfig: { rules },
  });
  const results = await eslint.lintFiles(targets.length ? targets : defaultTargets);
  const errors = ESLint.getErrorResults(results);
  const details = !byFile && targets.length ? results : errors;
  if (details.length) {
    const formatter = await eslint.loadFormatter('stylish');
    console.log(formatter.format(details));
  }
  if (byFile) {
    console.log(fileReport(results, targets.length > 0));
  } else {
    printSummary(results);
  }
  if (errors.length) {
    process.exitCode = 1;
  }
}

function printSummary(results) {
  const counts = new Map();
  for (const file of results) {
    for (const { ruleId } of file.messages) {
      const name = ruleId ?? 'configuration or parsing';
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  console.log(results.length, 'files reviewed');
  for (const [rule, count] of [...counts].sort(([a], [b]) => a.localeCompare(b))) {
    console.log(rule, count);
  }
}

await review(process.argv.slice(2));
