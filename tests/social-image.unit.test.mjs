import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { socialKey, socialPath } from '../packages/theme/src/social/model.mjs';
import { imageType } from '../packages/theme/src/social/inspect.mjs';
import { resolveSocialImage } from '../packages/theme/src/social/resolve.mjs';

const data = {
  title: 'A title',
  author: 'Author',
  site: 'My site',
  locale: 'en',
  showCredits: true,
};
test('share image URLs change with visible metadata and respect base paths', () => {
  assert.equal(socialKey(data), socialKey({ ...data }));
  for (const key of ['title', 'author', 'site', 'locale']) {
    assert.notEqual(socialKey(data), socialKey({ ...data, [key]: 'changed' }));
  }
  assert.equal(socialPath(data, '/blog/'), `/blog/_social/${socialKey(data)}.png`);
  assert.notEqual(socialKey(data), socialKey({ ...data, showCredits: false }));
});

test('custom images take priority, disabled mode keeps the hero, missing files fail clearly', async () => {
  const publicDir = await mkdtemp(path.join(tmpdir(), 'anglefeint-social-'));
  try {
    const fallback = { src: '/hero.webp', width: 600, height: 400 };
    const options = { data, publicDir, fallback, enabled: false };
    assert.equal(await resolveSocialImage(options), fallback);
    for (const override of [
      'relative.png',
      '//example.com/share.png',
      'http://example.com/share.png',
    ]) {
      await assert.rejects(
        resolveSocialImage({ ...options, override }),
        /public-root path or HTTPS/
      );
    }
    const custom = { src: '/custom.png', width: 1200, height: 630 };
    assert.equal(await resolveSocialImage({ ...options, override: custom }), custom);
    assert.deepEqual(
      await resolveSocialImage({ ...options, override: 'https://example.com/share.png' }),
      { src: 'https://example.com/share.png' }
    );
    assert.match((await resolveSocialImage({ ...options, enabled: true })).src, /^\/_social\//);
    function png(background) {
      return sharp({ create: { width: 1000, height: 520, channels: 3, background } })
        .png()
        .toBuffer();
    }
    await writeFile(path.join(publicDir, 'cover.png'), await png('blue'));
    const first = await resolveSocialImage({ ...options, override: '/cover.png', base: '/sub/' });
    assert.match(first.src, /^\/sub\/cover.png\?v=/);
    assert.deepEqual(
      [first.width, first.height, imageType(first.format)],
      [1000, 520, 'image/png']
    );
    await writeFile(path.join(publicDir, 'cover.png'), await png('green'));
    assert.notEqual(
      first.src,
      (await resolveSocialImage({ ...options, override: '/cover.png', base: '/sub/' })).src
    );
    await assert.rejects(
      resolveSocialImage({ ...options, override: '/missing.png' }),
      /A title.*missing.png/
    );
    await assert.rejects(
      resolveSocialImage({ ...options, override: '/%2e%2e/private.png' }),
      /escapes/
    );
  } finally {
    await rm(publicDir, { recursive: true, force: true });
  }
});

test('fragment cards use visible prose, then image descriptions or code', async () => {
  const { fragmentText, boundedExcerpt } =
    await import('../packages/theme/src/social/fragment-text.mjs');
  assert.equal(
    fragmentText(
      '<p>Hi <b>there</b> &amp; hello</p><pre>code</pre><img alt="pic"><span aria-hidden="true">hidden</span>'
    ),
    'Hi there & hello'
  );
  assert.equal(fragmentText('<img alt="Only image">'), 'Only image');
  assert.equal(fragmentText('<pre><code>x &lt; y</code></pre>'), 'x < y');
  assert.equal(fragmentText('<img alt="">'), '');
  assert.equal(boundedExcerpt('👩🏽‍💻'.repeat(200)), '👩🏽‍💻'.repeat(159) + '…');
});
