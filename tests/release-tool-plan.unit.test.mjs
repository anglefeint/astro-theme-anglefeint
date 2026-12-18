import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deliveryTools,
  executeNpmToolPlan,
  planNpmTools,
  validateToolSelection,
} from '../scripts/release-tool-plan.mjs';
import { createNpmOperations } from '../scripts/npm-release-tools.mjs';

function fixture(opts = {}) {
  const commands = [],
    captures = [];
  let audits = 0;
  const pkg = { name: '@anglefeint/astro-theme', version: '0.33.1' };
  const operations = createNpmOperations(opts, {
    pkg,
    npmEnv: {},
    session: {
      stage: async (_label, action) => {
        return action({});
      },
    },
    run: async (command, args) => commands.push([command, ...args]),
    audit: () => audits++,
    capture: (command, args) => {
      captures.push(args);
      if (command === 'git') {
        return 'a'.repeat(40);
      }
      return '0.33.0';
    },
  });
  return {
    commands,
    captures,
    operations,
    get audits() {
      return audits;
    },
  };
}

test('publication mechanics audit and upload once, without hidden source/install/browser checks', async () => {
  const f = fixture();
  await executeNpmToolPlan(['npm-upload', 'npm-upload'], (name) => f.operations[name]());
  assert.equal(f.audits, 1);
  assert.deepEqual(
    f.commands.map((c) => c[1]),
    ['run', 'whoami', 'publish']
  );
  assert.equal(f.commands[0][2], 'theme:pack');
  assert.deepEqual(
    f.captures.map(([command]) => command),
    ['view', 'rev-parse']
  );
  assert(!planNpmTools(['npm-upload']).some((n) => /source|installed|browser/.test(n)));
});

test('full checks require real prior consent and focused tests require safe explicit paths', () => {
  assert.throws(
    () => validateToolSelection(planNpmTools(['installed-matrix'])),
    /confirmation required/
  );
  validateToolSelection(planNpmTools(['installed-matrix']), { confirmed: true });
  assert.throws(() => validateToolSelection(['unit-tests']), /explicit/);
  assert.throws(
    () => validateToolSelection(['unit-tests'], { testFiles: ['tests/../bad.test.mjs'] }),
    /literal/
  );
  validateToolSelection(['unit-tests'], { testFiles: ['tests/release-tool-plan.unit.test.mjs'] });
  for (const n of [
    'browsers',
    'consumer-npm',
    'consumer-pnpm',
    'consumer-upgrade',
    'local-upgrade',
  ]) {
    assert.equal(deliveryTools[n].requiresUserConfirmation, true, n);
  }
});

test('dry-run mechanics retain audits but skip authentication and download verification', async () => {
  const f = fixture({ dryRun: true, tag: 'alpha' });
  await executeNpmToolPlan(['npm-upload'], (n) => f.operations[n]());
  assert.equal(f.audits, 1);
  assert.deepEqual(f.commands, [
    ['npm', 'run', 'theme:pack'],
    ['npm', 'publish', '--access', 'public', '--tag', 'alpha', '--dry-run'],
  ]);
  assert.ok(f.captures.some((args) => args[0] === 'view'));
  assert.ok(!f.captures.some((args) => args[0] === 'pack'));
});
