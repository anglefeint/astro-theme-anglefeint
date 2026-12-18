import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, stat, symlink, lstat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { prepareCoverEdges } from '../packages/theme/src/covers/edges.mjs';
import { prepareCovers, coverData } from '../packages/theme/src/covers/prepare.mjs';

test('edge preparation reuses content-hashed variants, repairs cache and leaves originals/cover manifest unchanged', async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-edges-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const originals = path.join(root, 'src/assets/blog/covers/originals'),
    posts = path.join(root, 'src/content/blog/en');
  await mkdir(originals, { recursive: true });
  await mkdir(posts, { recursive: true });
  await sharp({ create: { width: 100, height: 50, channels: 3, background: '#123456' } })
    .png()
    .toFile(path.join(originals, 'a.png'));
  await writeFile(
    path.join(posts, 'a.md'),
    "---\nheroImage: '../../../assets/blog/covers/originals/a.png'\n---\n"
  );
  const state = await prepareCovers({ root });
  const manifest = path.join(root, 'src/assets/blog/covers/manifest.json');
  const before = await readFile(manifest);
  await prepareCoverEdges(state);
  assert.equal(state.edgeFiles.length, 1);
  const record = state.edgeFiles[0],
    target = path.join(record.directory, record.file);
  const first = await stat(target);
  await prepareCoverEdges(state);
  assert.equal((await stat(target)).mtimeMs, first.mtimeMs);
  assert.deepEqual(await readFile(manifest), before);
  const image = Object.values(coverData(state, '/base/').sources)[0];
  assert.ok(image.variants[0].edgeSrc.startsWith('/base/_blog-covers/'));
  const metadata = await sharp(target).metadata();
  assert.equal(metadata.width, 50);
  assert.equal(metadata.height, 25);
  await writeFile(target, 'corrupt');
  await prepareCoverEdges(state);
  assert.ok((await readFile(target)).length > 7);
  const external = path.join(root, 'outside-cache.txt');
  await writeFile(external, 'preserve');
  await rm(target);
  await symlink(external, target);
  await prepareCoverEdges(state);
  assert.equal(await readFile(external, 'utf8'), 'preserve');
  assert.equal((await lstat(target)).isSymbolicLink(), false);
});
