import path from 'node:path';
import { complexityRules } from './complexity.mjs';

// Ask ESLint to measure every function in report mode only. Normal lint limits stay intact.
export const measurementRules = {
  'max-lines': ['warn', { ...complexityRules['max-lines'][1], max: 0 }],
  'max-lines-per-function': ['warn', { ...complexityRules['max-lines-per-function'][1], max: 0 }],
  complexity: ['warn', 0],
};

const metrics = new Map([
  ['max-lines', { key: 'lines', pattern: /too many lines \((\d+)\)/ }],
  ['max-lines-per-function', { key: 'longest', pattern: /too many lines \((\d+)\)/ }],
  ['complexity', { key: 'peak', pattern: /complexity of (\d+)/ }],
]);

export function fileReport(results, includeAll = false) {
  const rows = results
    .filter((result) => !result.fatalErrorCount)
    .map(measureFile)
    .filter((row) => includeAll || exceedsLimit(row))
    .sort((a, b) => b.lines - a.lines || a.file.localeCompare(b.file));

  return [
    'Lines  Longest@line  Complexity@line  File',
    ...rows.map(formatRow),
    'Files shown: ' + rows.length + ' / ' + results.length + ' reviewed',
  ].join('\n');
}

function measureFile({ filePath, messages }) {
  const row = { file: path.relative(process.cwd(), filePath), lines: 0 };
  for (const { ruleId, message, line } of messages) {
    const metric = metrics.get(ruleId);
    if (!metric) {
      continue;
    }
    // ESLint exposes counts in the formatted message. Fail visibly if its wording changes.
    const match = metric.pattern.exec(message);
    if (!match) {
      throw new Error('Unknown ESLint metric format for ' + ruleId + ' in ' + row.file);
    }
    const value = Number(match[1]);
    if (metric.key === 'lines') {
      row.lines = value;
    } else if (!row[metric.key] || value > row[metric.key].value) {
      row[metric.key] = { value, line };
    }
  }
  return row;
}

function exceedsLimit({ lines, longest, peak }) {
  return (
    lines > complexityRules['max-lines'][1].max ||
    longest?.value > complexityRules['max-lines-per-function'][1].max ||
    peak?.value > complexityRules.complexity[1]
  );
}

function formatRow({ lines, longest, peak, file }) {
  return [
    String(lines).padStart(5),
    formatMetric(longest).padStart(12),
    formatMetric(peak).padStart(15),
    file,
  ].join('  ');
}

function formatMetric(metric) {
  return metric ? metric.value + '@' + metric.line : '-';
}
