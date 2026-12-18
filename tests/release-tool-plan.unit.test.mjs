import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deliveryTools,
  executeNpmToolPlan,
  planNpmTools,
  validateToolSelection,
} from '../scripts/release-tool-plan.mjs';
import { createNpmOperations } from '../scripts/npm-release-tools.mjs';

function fixture(opts = {}, registryOverrides = {}) {
  const commands = [],
    captures = [],
    records = [];
  let audits = 0;
  const pkg = { name: '@anglefeint/astro-theme', version: '0.33.1' };
  const operations = createNpmOperations(opts, {
    pkg,
    npmEnv: {},
    cacheDir: 'unused',
    session: {
      stage: async (_label, action) => {
        const record = {};
        records.push(record);
        return action(record);
      },
    },
    run: async (command, args) => commands.push([command, ...args]),
    audit: () => audits++,
    capture: (command, args) => {
      captures.push(args);
      if (command === 'git') {
        return 'a'.repeat(40);
      }
      if (!args.includes('--json')) {
        return '0.33.0';
      }
      const dist = { integrity: 'sha512-test', shasum: 'b'.repeat(40) };
      if (args[0] !== 'view') {
        return JSON.stringify([{ ...pkg, ...dist }]);
      }
      if (args[2] === 'version') {
        return JSON.stringify(pkg.version);
      }
      return JSON.stringify({ ...pkg, gitHead: 'a'.repeat(40), dist, ...registryOverrides });
    },
  });
  return {
    commands,
    captures,
    records,
    operations,
    get audits() {
      return audits;
    },
  };
}

test('publication mechanics audit and upload once, without hidden source/install/browser checks', async () => {
  const f = fixture();
  await executeNpmToolPlan(['npm-delivery', 'npm-delivery'], (name) => f.operations[name]());
  assert.equal(f.audits, 1);
  assert.deepEqual(
    f.commands.map((c) => c[1]),
    ['run', 'whoami', 'publish']
  );
  assert.equal(f.commands[0][2], 'theme:pack');
  assert(f.captures.some((c) => c[0] === 'pack'));
  assert(f.captures.some((c) => c[0] === 'rev-parse'));
  assert(!planNpmTools(['npm-delivery']).some((n) => /source|installed|browser/.test(n)));
});

test('normal delivery rejects a registry source mismatch after a single accepted upload', async () => {
  const f = fixture({}, { gitHead: 'c'.repeat(40) });
  await assert.rejects(
    executeNpmToolPlan(['npm-delivery'], (name) => f.operations[name]()),
    (error) => error.code === 'IDENTITY_MISMATCH' && error.attempt === 1
  );
  assert.equal(f.commands.filter((c) => c[1] === 'publish').length, 1);
  assert(!f.captures.some((c) => c[0] === 'pack'));
  assert.equal(f.records.at(-1).verificationFailures[0].code, 'IDENTITY_MISMATCH');
  assert.equal(f.records.at(-1).verificationFailures[0].action, 'stop');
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
  await executeNpmToolPlan(['npm-delivery'], (n) => f.operations[n]());
  assert.equal(f.audits, 1);
  assert.deepEqual(f.commands, [
    ['npm', 'run', 'theme:pack'],
    ['npm', 'publish', '--access', 'public', '--tag', 'alpha', '--dry-run'],
  ]);
  assert.ok(f.captures.some((args) => args[0] === 'view'));
  assert.ok(!f.captures.some((args) => args[0] === 'pack'));
});
