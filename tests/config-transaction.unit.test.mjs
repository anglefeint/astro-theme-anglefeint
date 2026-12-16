import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { applyConfigPlan } from '../packages/theme/src/scaffold/config-transaction.mjs';

const relativeEntry = 'src/settings/theme.ts';
const target = 'src/settings/data/a.json';
const second = 'src/settings/data/b.json';

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'angle-config-transaction-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const entry = path.join(root, relativeEntry);
  const lock = path.join(root, '.anglefeint/config-split.lock');
  await mkdir(path.dirname(entry), { recursive: true });
  await writeFile(entry, 'original');
  const plan = {
    root,
    relativeEntry,
    source: 'original',
    command: 'data init',
    files: new Map([
      [target, 'a'],
      [second, 'b'],
      [relativeEntry, 'updated'],
    ]),
    log() {},
    async load(file) {
      assert.equal(file, path.join(root, 'src/site.config.ts'));
      return { THEME_CONFIG: { version: await readFile(entry, 'utf8') } };
    },
    verify(before, after) {
      assert.equal(before.version, 'original');
      assert.equal(after.version, 'updated');
    },
  };
  return { plan, entry, root, lock };
}

test('another migration keeps ownership of its lock and no backup is made', async (t) => {
  const { plan, entry, lock } = await fixture(t);
  await mkdir(path.dirname(lock));
  await writeFile(lock, 'other');
  await assert.rejects(applyConfigPlan(plan), /Another config migration/);
  assert.equal(await readFile(lock, 'utf8'), 'other');
  assert.deepEqual(await readdir(path.dirname(lock)), ['config-split.lock']);
  assert.equal(await readFile(entry, 'utf8'), 'original');
});

test('exclusive creation rolls back earlier targets and preserves a late collision', async (t) => {
  const { plan, root, lock } = await fixture(t);
  plan.preflight = async function createConflict() {
    await mkdir(path.dirname(path.join(root, second)));
    await writeFile(path.join(root, second), 'mine');
  };
  await assert.rejects(applyConfigPlan(plan), (error) => error.cause?.code === 'EEXIST');
  assert.equal(await readFile(path.join(root, second), 'utf8'), 'mine');
  await assert.rejects(readFile(path.join(root, target)), { code: 'ENOENT' });
  await assert.rejects(readFile(lock), { code: 'ENOENT' });
});

for (const editEntry of [true, false]) {
  test(`failed verification retains concurrent edits to ${editEntry ? 'entry' : 'target'}`, async (t) => {
    const { plan, root, entry, lock } = await fixture(t);
    const load = plan.load;
    plan.load = async function editDuringVerification(file) {
      const result = await load(file);
      if (result.THEME_CONFIG.version === 'updated') {
        await writeFile(editEntry ? entry : path.join(root, target), 'mine');
        throw new Error('verification failed');
      }
      return result;
    };
    await assert.rejects(
      applyConfigPlan(plan),
      editEntry ? /Concurrent changes retained/ : /Original configuration restored/
    );
    assert.equal(await readFile(entry, 'utf8'), editEntry ? 'mine' : 'original');
    assert.equal(await readFile(path.join(root, target), 'utf8'), editEntry ? 'a' : 'mine');
    const files = await readdir(path.dirname(path.join(root, target)));
    assert.deepEqual(files.sort(), editEntry ? ['a.json', 'b.json'] : ['a.json']);
    await assert.rejects(readFile(lock), { code: 'ENOENT' });
    const backups = path.join(root, '.anglefeint/backups');
    const [name] = await readdir(backups);
    assert.equal(await readFile(path.join(backups, name, 'theme.ts'), 'utf8'), 'original');
    assert.deepEqual(
      JSON.parse(await readFile(path.join(backups, name, 'manifest.json'), 'utf8')),
      { schema: 1, entry: relativeEntry, created: [target, second] }
    );
  });
}
