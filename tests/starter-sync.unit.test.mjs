import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  cleanupUnexpectedStarterContent,
  validateSyncBranches,
} from '../tools/maintainer/sync-starter.mjs';

test('starter sync rejects source targets and main aliases', () => {
  for (const [source, target] of [
    ['main', 'main'],
    ['origin/main', 'main'],
    ['main', 'refs/heads/main'],
    ['starter', 'starter'],
    ['origin/starter', 'starter'],
  ]) {
    assert.throws(() => validateSyncBranches(source, target), /distribution branch/);
  }
  assert.doesNotThrow(() => validateSyncBranches('main', 'starter'));
});

test('starter cleanup keeps onboarding and removes extra posts on native paths', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-cleanup-test-'));
  try {
    const dir = path.join(root, 'src/content/blog/en');
    await mkdir(dir, { recursive: true });
    for (const file of ['welcome-to-anglefeint.md', 'extra.md', 'asset.txt']) {
      await writeFile(path.join(dir, file), file);
    }
    assert.deepEqual(await cleanupUnexpectedStarterContent(root), ['src/content/blog/en/extra.md']);
    assert.equal(
      await readFile(path.join(dir, 'welcome-to-anglefeint.md'), 'utf8'),
      'welcome-to-anglefeint.md'
    );
    assert.equal(await readFile(path.join(dir, 'asset.txt'), 'utf8'), 'asset.txt');
    await assert.rejects(readFile(path.join(dir, 'extra.md')), { code: 'ENOENT' });
    assert.deepEqual(await cleanupUnexpectedStarterContent(root), []);
  } finally {
    assert.equal(path.dirname(root), os.tmpdir());
    await rm(root, { recursive: true, force: true });
  }
});
