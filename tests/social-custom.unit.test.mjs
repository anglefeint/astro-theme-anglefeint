import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, stat, rm, symlink, readdir } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { renderCustomImage } from '../packages/theme/src/social/custom.mjs';
import { resolveSocialImage } from '../packages/theme/src/social/resolve.mjs';

test('portrait card keeps the top and bottom markers and fills its sides', async () => {
  const svg = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="800"><rect width="400" height="800" fill="#47b470"/><rect width="400" height="40" fill="red"/><rect y="760" width="400" height="40" fill="blue"/></svg>'
  );
  const output = await renderCustomImage(svg);
  const { format, width, height } = await sharp(output).metadata();
  assert.deepEqual([format, width, height], ['jpeg', 1200, 630]);
  const pixels = await sharp(output).raw().toBuffer();
  function at(x, y, c) {
    return pixels[(y * width + x) * 3 + c];
  }
  assert.ok(at(600, 8, 0) > 220 && at(600, 621, 2) > 220);
  assert.ok(at(20, 315, 1) > 40 && at(20, 315, 1) < at(600, 315, 1));
});

test('detailed large image stays within the size budget', async () => {
  const png = await sharp(randomBytes(1200 * 630 * 3), {
    raw: { width: 1200, height: 630, channels: 3 },
  })
    .png()
    .toBuffer();
  assert.ok((await renderCustomImage(png)).length <= 500_000);
});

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
