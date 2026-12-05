import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { resolveSiteIcons } from '../packages/theme/src/utils/site-icons.mjs';
import { STARTER_MANAGED_FILES } from '../scripts/starter-manifest.mjs';

const fallback = {
  'favicon.svg': '/blog/_astro/favicon.hash.svg',
  'favicon.ico': '/blog/_astro/favicon.hash.ico',
  'apple-touch-icon.png': '/blog/_astro/apple-touch-icon.hash.png',
};
test('site-owned icons take priority per file, with base paths and package fallback for older starters', async () => {
  const publicDir = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-site-icons-'));
  try {
    assert.deepEqual(resolveSiteIcons({ publicDir, base: '/blog/', fallback }), fallback);
    await writeFile(path.join(publicDir, 'favicon.svg'), '<svg>Personal icon</svg>');
    await mkdir(path.join(publicDir, 'favicon.ico'));
    assert.deepEqual(resolveSiteIcons({ publicDir, base: '/blog/', fallback }), {
      ...fallback,
      'favicon.svg': '/blog/favicon.svg',
    });
    await writeFile(path.join(publicDir, 'apple-touch-icon.png'), 'Personal Apple icon');
    assert.equal(
      resolveSiteIcons({ publicDir, base: '/blog', fallback })['apple-touch-icon.png'],
      '/blog/apple-touch-icon.png'
    );
    assert.equal(resolveSiteIcons({ publicDir, fallback })['favicon.svg'], '/favicon.svg');
    assert.equal(
      await readFile(path.join(publicDir, 'favicon.svg'), 'utf8'),
      '<svg>Personal icon</svg>'
    );
  } finally {
    await rm(publicDir, { recursive: true, force: true });
  }
});

test('starter and package include identical approved artwork, a 180px PNG and a genuine multi-size ICO', async () => {
  for (const name of Object.keys(fallback)) {
    assert(STARTER_MANAGED_FILES.includes(`public/${name}`));
    assert.deepEqual(
      await readFile(`public/${name}`),
      await readFile(`packages/theme/src/assets/theme/icons/${name}`)
    );
  }
  const png = await readFile('public/apple-touch-icon.png');
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.readUInt32BE(16), 180);
  assert.equal(png.readUInt32BE(20), 180);
  const ico = await readFile('public/favicon.ico');
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 4);
  for (const [index, size] of [16, 32, 48, 64].entries()) {
    const offset = 6 + index * 16;
    assert.equal(ico[offset], size);
    assert.equal(ico[offset + 1], size);
    const start = ico.readUInt32LE(offset + 12),
      length = ico.readUInt32LE(offset + 8);
    assert(start + length <= ico.length);
    assert.deepEqual([...ico.subarray(start, start + 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  }
});
