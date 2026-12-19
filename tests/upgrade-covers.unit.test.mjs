import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { link, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import history from '../packages/theme/src/upgrade/cover-history.json' with { type: 'json' };
import {
  applyCovers,
  backupCovers,
  planCovers,
  restoreCovers,
} from '../packages/theme/src/upgrade/covers.mjs';

const folder = 'src/assets/blog/default-covers';
const name = 'ai-03.webp';
const old = Buffer.from('fixture original');
const catalog = { [name]: { ...history[name], previous: [hash(old)] } };

function hash(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'upgrade-covers-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = path.join(root, folder);
  const backup = path.join(root, 'backup');
  await mkdir(dir, { recursive: true });
  await mkdir(backup);
  return { root, dir, backup, file: path.join(dir, name) };
}

test('bundled cover hashes and starter artwork agree for every migration', async () => {
  for (const [file, entry] of Object.entries(history)) {
    const starter = await readFile(path.join(folder, file));
    assert.equal(hash(starter), entry.current);
    assert.deepEqual(await readFile(path.join('packages/theme', folder, file)), starter);
    assert.ok(!entry.previous.includes(entry.current));
  }
});

test('preview, update, repeat and rollback respect exact cover bytes and target version', async (t) => {
  const { root, dir, backup, file } = await fixture(t);
  await writeFile(file, old);
  await writeFile(path.join(dir, 'custom.webp'), old);
  assert.deepEqual(await planCovers(root, '0.41.0', catalog), []);
  const changes = await planCovers(root, '0.49.2', catalog);
  assert.deepEqual(
    changes.map((item) => item.name),
    [name]
  );
  assert.deepEqual(await readFile(file), old);
  const covers = await backupCovers(backup, changes);
  await applyCovers(root, changes, () => {});
  assert.equal(hash(await readFile(file)), history[name].current);
  assert.deepEqual(await readFile(path.join(dir, 'custom.webp')), old);
  assert.deepEqual(await planCovers(root, '0.49.2', catalog), []);
  await restoreCovers(root, { backup, covers }, catalog);
  assert.deepEqual(await readFile(file), old);
  await applyCovers(root, changes, () => {});
  await writeFile(file, 'personal');
  await restoreCovers(root, { backup, covers }, catalog);
  assert.equal(await readFile(file, 'utf8'), 'personal');
  assert.deepEqual(await planCovers(root, '0.49.2', catalog), []);
});

test('never recreate, follow links, or overwrite a concurrent edit', async (t) => {
  const { root, dir, file } = await fixture(t);
  await writeFile(file, old);
  const changes = await planCovers(root, '0.42.0', catalog);
  await writeFile(file, 'edited during install');
  await applyCovers(root, changes, () => {});
  assert.equal(await readFile(file, 'utf8'), 'edited during install');
  await rm(file);
  await applyCovers(root, changes, () => {});
  assert.deepEqual(await readdir(dir), []);
  const personal = path.join(root, 'personal.webp');
  await writeFile(personal, old);
  await link(personal, file);
  assert.deepEqual(await planCovers(root, '0.42.0', catalog), []);
  await rm(file);
  await symlink(personal, file);
  assert.deepEqual(await planCovers(root, '0.42.0', catalog), []);
  await rm(dir, { recursive: true });
  const other = path.join(root, 'other');
  await mkdir(other);
  await writeFile(path.join(other, name), old);
  await symlink(other, dir, 'dir');
  await applyCovers(root, changes, () => {});
  assert.deepEqual(await readFile(path.join(other, name)), old);
});

test('invalid recovery names and damaged backups cannot overwrite local covers', async (t) => {
  const { root, backup, file } = await fixture(t);
  await writeFile(file, old);
  const changes = await planCovers(root, '0.42.0', catalog);
  const covers = await backupCovers(backup, changes);
  await applyCovers(root, changes, () => {});
  await writeFile(path.join(backup, name), 'damaged');
  await assert.rejects(restoreCovers(root, { backup, covers }, catalog), /checksum/);
  await assert.rejects(
    restoreCovers(root, { backup, covers: { '../other': covers[name] } }),
    /Invalid/
  );
  assert.equal(hash(await readFile(file)), history[name].current);
});
