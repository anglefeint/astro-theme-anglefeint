import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';

import { packageManager } from '../packages/theme/src/package-manager/index.mjs';
import { upgradeProject } from '../packages/theme/src/upgrade/index.mjs';
import { guard, recover, snapshot } from '../packages/theme/src/upgrade/snapshot.mjs';
import { PACKAGE } from '../packages/theme/src/upgrade/compatibility.mjs';

const configs = [
  ['npm', '11.0.0', 'package-lock.json', 'ci', 'npx'],
  ['pnpm', '10.14.0', 'pnpm-lock.yaml', 'install', 'pnpm dlx'],
  ['yarn', '1.22.22', 'yarn.lock', 'install', 'npx'],
  ['yarn', '4.9.2', 'yarn.lock', 'install', 'yarn dlx -p'],
  ['bun', '1.4.5', 'bun.lock', 'install', 'bun x --package'],
];
const from = '0.42.0',
  to = '0.48.2',
  astro = '7.4.12';
async function fixture(t, [name, version, lock]) {
  const root = await mkdtemp(path.join(tmpdir(), 'anglefeint-contract-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const pkg = {
    dependencies: { [PACKAGE]: from },
    anglefeint: { projectSchema: 1 },
    packageManager: name + '@' + version,
  };
  function file(f) {
    return path.join(root, f);
  }
  async function put(f, v) {
    await mkdir(path.dirname(file(f)), { recursive: true });
    await writeFile(file(f), v);
  }
  function get(f) {
    return readFile(file(f), 'utf8');
  }
  const theme = 'node_modules/' + PACKAGE + '/package.json';
  const initial = {
    'package.json': JSON.stringify(pkg),
    [lock]: version.startsWith('4.') ? '__metadata:\n' : 'original',
    'src/site.config.ts': 'personal',
    'src/content/blog/en/post.md': 'keep me',
    'src/settings/dl-data/mine.json': '{"title":"Personal topic"}',
    'src/assets/blog/default-covers/ai-03.webp': 'personal artwork',
    'public/music/track.mp3': 'user media',
    'src/pages/projects.astro': '<h1>My custom page</h1>',
    'astro.config.mjs': '@anglefeint/astro-theme/integration',
    [theme]: JSON.stringify({ version: from }),
    'node_modules/astro/package.json': JSON.stringify({ version: astro }),
  };
  for (const [f, v] of Object.entries(initial)) {
    await put(f, v);
  }
  async function executeCommand(binary, args) {
    assert.equal(binary, name);
    return args[0] === 'config' ? 'node-modules' : version;
  }
  async function assertPreserved(mode) {
    const changed = { success: ['package.json', lock, theme], restore: [theme] };
    for (const [file, data] of Object.entries(initial)) {
      if (!changed[mode]?.includes(file)) {
        assert.equal(await get(file), data, file);
      }
    }
  }
  return { root, pkg, get, put, theme, initial, executeCommand, assertPreserved };
}
for (const config of configs) {
  const [name, version, lock, restore, launcher] = config;
  test(name + ' ' + version + ' upgrade contract', async (t) => {
    for (const mode of ['check', 'success', 'install', 'doctor', 'restore']) {
      await t.test(mode, async (t) => {
        const { root, theme, get, put, initial, pkg, executeCommand, assertPreserved } =
          await fixture(t, config);
        const lines = [],
          calls = [];
        async function run(args, cwd, env) {
          calls.push(args);
          assert.equal(cwd, root);
          if (args.includes('view') || args.includes('info')) {
            const metadata = { name: PACKAGE, version: to, anglefeint: pkg.anglefeint };
            return JSON.stringify(
              launcher === 'npx' && name === 'yarn' ? { type: 'inspect', data: metadata } : metadata
            );
          }
          if (args[0] === 'run') {
            assert.equal(args[1], 'doctor');
            assert.ok(env.ANGLEFEINT_UPGRADE_ID);
            if (mode === 'doctor' || mode === 'restore') {
              throw new Error('doctor failed');
            }
          } else if (args.includes(PACKAGE + '@' + to)) {
            assert.ok(args.includes('--ignore-scripts') || args.includes('--mode=skip-build'));
            await put(lock, 'changed');
            await put('package.json', JSON.stringify({ ...pkg, dependencies: { [PACKAGE]: to } }));
            await put(theme, JSON.stringify({ version: to }));
            if (mode === 'install') {
              throw new Error('installation failed');
            }
          } else {
            assert.equal(args[0], restore);
            assert.ok(
              args.includes('--frozen-lockfile') || args.includes('--immutable') || args[0] === 'ci'
            );
            assert.equal(await get(lock), initial[lock]);
            if (mode === 'restore') {
              throw new Error('offline');
            }
            await put(theme, initial[theme]);
          }
          return '';
        }
        const attempt = upgradeProject({
          root,
          run,
          executeCommand,
          check: mode === 'check',
          log: (line) => lines.push(line),
        });
        if (mode === 'restore') {
          await assert.rejects(attempt, /Recovery incomplete.*offline/);
          await assert.rejects(guard(root), /interrupted/);
        } else if (['install', 'doctor'].includes(mode)) {
          await assert.rejects(attempt, /previous dependencies restored/);
          await guard(root);
        } else {
          const result = await attempt;
          const guide = lines.join('\n');
          assert.ok(guide.includes(launcher + ' ' + PACKAGE + '@' + to));
          assert.ok(guide.includes(name + ' install'));
          assert.ok(guide.includes('doctor ai --json'));
          if (mode === 'check') {
            assert.equal(calls.length, 1);
            await assert.rejects(readdir(path.join(root, '.anglefeint')), { code: 'ENOENT' });
          } else {
            assert.deepEqual(calls.at(-1), ['run', 'doctor']);
            assert.equal(
              await readFile(path.join(result.backup, 'package.json'), 'utf8'),
              initial['package.json']
            );
          }
        }
        await assertPreserved(mode);
      });
    }
  });
}
test('detection fails closed for conflicting declarations, locks, workspace children and PnP', async (t) => {
  const { root, pkg, put, executeCommand } = await fixture(t, configs[3]);
  await assert.rejects(
    packageManager(root, pkg, {
      executeCommand: async (_, args) => (args[0] === 'config' ? 'pnp' : '4.9.2'),
    }),
    /PnP/
  );
  await assert.rejects(packageManager(root, { ...pkg, packageManager: 'npm@11.0.0' }), /conflicts/);
  await put('bun.lock', '');
  await assert.rejects(packageManager(root, pkg), /Conflicting/);
  await put('pnpm-workspace.yaml', 'packages: []');
  await assert.rejects(
    packageManager(path.join(root, 'src'), pkg, { executeCommand }),
    /Workspace/
  );
});
test('live upgrade guard, interrupted recovery preview and stale confirmation protection', async (t) => {
  const { root, pkg, get, put } = await fixture(t, configs[0]);
  delete pkg.packageManager;
  await put('package.json', JSON.stringify(pkg));
  const manager = await packageManager(root, pkg);
  const state = await snapshot(root, manager, { from, to, astro });
  await assert.rejects(guard(root, true), /interrupted/);
  await assert.rejects(
    recover(root, true, () => {}),
    /still running/
  );
  await assert.rejects(snapshot(root, manager, { from, to, astro }), { code: 'EEXIST' });
  const record = '.anglefeint/upgrade-state.json';
  await put(record, JSON.stringify({ ...JSON.parse(await get(record)), pid: 2147483647 }));
  let message;
  await recover(root, true, (line) => {
    message = line;
  });
  await put('package.json', '{"changed":true}');
  await assert.rejects(
    recover(root, message.split(' ').at(-1), () => {}),
    /changed/
  );
  assert.equal(await get('package.json'), '{"changed":true}');
  await access(state.backup);
});
