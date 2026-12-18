import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, stat, rm, symlink, readdir } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import sharp from 'sharp';
import { resolveSocialImage } from '../packages/theme/src/social/resolve.mjs';

test('explicit public, relative and site images share cached JPEGs even without automatic cards', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'anglefeint-custom-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const cacheDir = path.join(root, 'cache');
  const options = {
    custom: { root, cacheDir },
    base: '/blog/',
    publicDir: root,
    data: { title: 'Photo' },
    enabled: false,
  };
  const original = path.join(root, 'image.png');
  function make(background) {
    return sharp({ create: { width: 800, height: 400, channels: 3, background } })
      .png()
      .toBuffer();
  }
  const input = await make('red');
  await writeFile(original, input);
  await writeFile(path.join(root, 'post.md'), '---\nogImage: ./image.png\n---\nText');
  function resolve(override) {
    return resolveSocialImage({ ...options, override });
  }
  const [site, entry] = await Promise.all([
    resolve('/image.png'),
    resolveSocialImage({
      ...options,
      filePath: 'post.md',
      override: { src: '/_astro/image.abc.png' },
    }),
  ]);
  assert.deepEqual(site, entry);
  assert.match(site.src, /^\/blog\/_social\/custom\/[a-f0-9]{24}\.jpg$/);
  const file = path.join(cacheDir, path.basename(site.src));
  const before = await stat(file);
  assert.equal((await resolve('/image.png')).src, site.src);
  assert.equal((await stat(file)).mtimeMs, before.mtimeMs);
  assert.deepEqual(await readFile(original), input);
  assert.equal((await readdir(cacheDir)).length, 1);
  await writeFile(original, await make('blue'));
  assert.notEqual((await resolve('/image.png')).src, site.src);
  assert.deepEqual(await resolve('https://example.org/a.png'), {
    src: 'https://example.org/a.png',
  });
  await symlink(tmpdir(), path.join(root, 'outside'), 'junction');
  await assert.rejects(resolve('/outside'), /Image not found|inside/);
});
