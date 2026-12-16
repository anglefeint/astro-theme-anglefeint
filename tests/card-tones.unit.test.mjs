import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdtemp, mkdir, readFile, writeFile, rm, stat, symlink, lstat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { cardTonePixels, prepareCardTones } from '../packages/theme/src/covers/card-tones.mjs';
import { prepareCovers, coverData } from '../packages/theme/src/covers/prepare.mjs';
import { blogCover, blogCardCover } from '../packages/theme/src/utils/blog-cover.ts';

test('card tones retain alpha/source pixels, dark black and distinct hover coloration', () => {
  const input = Buffer.from([0, 0, 0, 255, 180, 140, 100, 128, 255, 255, 255, 0]);
  const before = Buffer.from(input),
    normal = cardTonePixels(input, 'normal'),
    hover = cardTonePixels(input, 'hover');
  assert.deepEqual(input, before);
  assert.deepEqual(normal, input, 'default card colors preserve the source');
  assert.deepEqual([...normal.subarray(0, 4)], [0, 0, 0, 255]);
  assert.deepEqual([normal[7], normal[11]], [128, 0]);
  assert.deepEqual([hover[7], hover[11]], [128, 0]);
  assert.ok(hover[4] > normal[4], 'hover retains the brighter endpoint');
  assert.notDeepEqual(normal, hover);
});

test('prepared card pair reuses/repairs bytes, preserves article sources, responsive sizing and cache boundaries', async (t) => {
  const { root, article, alphaArticle, original } = await createCards(t);
  const state = await prepareCovers({ root });
  const manifest = path.join(root, 'src/assets/blog/covers/manifest.json'),
    before = await readFile(manifest),
    source = await readFile(original);
  await prepareCardTones(state);
  assert.equal(state.cardFiles.length, 4);
  const record = state.cardFiles[0],
    target = path.join(record.directory, record.file),
    bytes = await readFile(target),
    first = await stat(target);
  await prepareCardTones(state);
  assert.equal((await stat(target)).mtimeMs, first.mtimeMs);
  const data = coverData(state, '/notes/'),
    card = blogCardCover(data, article, { src: 'unused', width: 500, height: 250 });
  assert.match(card.normal.src, /^\/notes\/_blog-covers\/.*-normal.webp$/);
  assert.match(card.hover.src, /-hover.webp$/);
  assert.equal(
    blogCardCover(data, alphaArticle, { src: 'unused' }).hover,
    undefined,
    'transparent covers keep a single-image CSS fallback'
  );
  assert.equal(card.normal.width, 500);
  assert.equal(card.normal.height, 250);
  assert.equal(card.normal.srcset.split(', ').length, 2);
  assert.doesNotMatch(blogCover(data, article, { src: 'unused' }).src, /\.card-/);
  assert.equal(
    blogCardCover(data, undefined, { src: '/animated.gif', width: 100, height: 50 }).hover,
    undefined
  );
  const base = state.manifest.sources[Object.values(state.posts)[0]].variants[0];
  assert.deepEqual(
    bytes,
    await readFile(path.join(state.generated, base.file)),
    'default card reuses the prepared original without lossy recoloring'
  );
  const pixels = await sharp(path.join(state.generated, base.file)).ensureAlpha().raw().toBuffer();
  const decoded = await sharp(bytes).ensureAlpha().raw().toBuffer();
  const expected = cardTonePixels(pixels, 'normal');
  assert.equal(decoded.length, expected.length, 'encoding retains dimensions and RGBA');
  assert.ok(
    decoded.every((v, i) => Math.abs(v - expected[i]) <= 8),
    'solid-color fixture stays within WebP encoding tolerance'
  );
  await writeFile(target, 'corrupt');
  await prepareCardTones(state);
  assert.deepEqual(await readFile(target), bytes);
  const external = path.join(root, 'preserve.txt');
  await writeFile(external, 'preserve');
  await rm(target);
  await symlink(external, target);
  await prepareCardTones(state);
  assert.equal(await readFile(external, 'utf8'), 'preserve');
  assert.equal((await lstat(target)).isSymbolicLink(), false);
  assert.deepEqual(await readFile(manifest), before);
  assert.deepEqual(await readFile(original), source);
  await rm(record.directory, { recursive: true });
  const outside = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-card-outside-'));
  t.after(() => rm(outside, { recursive: true, force: true }));
  await symlink(outside, record.directory);
  await assert.rejects(prepareCardTones(state), /escapes project/);
});

async function createCards(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-card-tones-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const originals = path.join(root, 'src/assets/blog/covers/originals'),
    posts = path.join(root, 'src/content/blog/en');
  await mkdir(originals, { recursive: true });
  await mkdir(posts, { recursive: true });
  const original = path.join(originals, 'a.png'),
    article = path.join(posts, 'a.md');
  await sharp({ create: { width: 500, height: 250, channels: 3, background: '#426587' } })
    .png()
    .toFile(original);
  await writeFile(article, "---\nheroImage: '../../../assets/blog/covers/originals/a.png'\n---\n");
  await sharp({ create: { width: 100, height: 50, channels: 4, background: '#42658780' } })
    .png()
    .toFile(path.join(originals, 'alpha.png'));
  const alphaArticle = path.join(posts, 'alpha.md');
  await writeFile(
    alphaArticle,
    "---\nheroImage: '../../../assets/blog/covers/originals/alpha.png'\n---\n"
  );
  return { root, article, alphaArticle, original };
}
