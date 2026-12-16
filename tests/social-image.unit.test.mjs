import console from 'node:console';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { imageData, socialKey, socialPath } from '../packages/theme/src/social/model.mjs';
import { checkShareImage, imageType } from '../packages/theme/src/social/inspect.mjs';
import { resolveSocialImage } from '../packages/theme/src/social/resolve.mjs';
import { renderSocialImage, socialTemplate } from '../packages/theme/src/social/render.mjs';

const data = imageData('A title', 'Author', 'My site', 'en');
test('share image URLs change with visible metadata and respect base paths', () => {
  assert.equal(socialKey(data), socialKey({ ...data }));
  for (const key of ['title', 'author', 'site', 'locale']) {
    assert.notEqual(socialKey(data), socialKey({ ...data, [key]: 'changed' }));
  }
  assert.equal(socialPath(data, '/blog/'), `/blog/_social/${socialKey(data)}.png`);
  assert.notEqual(socialKey(data), socialKey({ ...data, showCredits: false }));
});

test('credits follow the existing switch without baking branding into the background', async () => {
  const hidden = imageData('A title', 'Author', 'My site', 'en', false);
  assert.match(JSON.stringify(socialTemplate(data)), /Theme by Anglefeint/);
  assert.doesNotMatch(JSON.stringify(socialTemplate(hidden)), /Theme by Anglefeint/);
  const visiblePng = await renderSocialImage(data);
  const hiddenPng = await renderSocialImage(hidden);
  assert.notDeepEqual(visiblePng, hiddenPng);
  // The shared artwork and article text stay unchanged outside the footer.
  function aboveFooter(png) {
    return sharp(png).extract({ left: 0, top: 0, width: 1200, height: 490 }).raw().toBuffer();
  }
  assert.deepEqual(await aboveFooter(visiblePng), await aboveFooter(hiddenPng));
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

test('offline rendering produces distinct 1200x630 PNGs for all starter languages and long titles', async () => {
  const titles = [
    'Build a personal site with Astro',
    '用 Astro 构建自己的技术博客',
    'Astroで自分のブログを作る',
    'Astro로 나만의 블로그 만들기',
    'Cómo crear tu blog: programación y diseño',
    'Programação e publicação: ação, coração, São Paulo',
    'Größe und Übersicht: zuverlässige Veröffentlichung',
    'Русский блог: инженерия, ёж и щука',
    '繁體中文：閱讀、搜尋與開發筆記',
    '非常长的文章标题'.repeat(40),
  ];
  const signatures = new Set();
  for (const title of titles) {
    const png = await renderSocialImage({ ...data, title });
    const meta = await sharp(png).metadata();
    assert.equal(meta.format, 'png');
    assert.equal(meta.width, 1200);
    assert.equal(meta.height, 630);
    signatures.add(png.toString('base64'));
  }
  assert.equal(signatures.size, titles.length);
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

test('fragment JPEGs have independent URLs and bounded text layouts', async () => {
  const { fragmentTemplate } = await import('../packages/theme/src/social/render.mjs');
  const note = {
    ...data,
    kind: 'fragment',
    date: '2026-12-13',
    label: 'Fragments',
    text: '正文'.repeat(65),
  };
  assert.notEqual(socialKey(note), socialKey(data));
  for (const key of ['text', 'date', 'label']) {
    assert.notEqual(socialKey(note), socialKey({ ...note, [key]: 'changed' }));
  }
  assert.match(socialPath(note, '/sub/'), /^\/sub\/_social\/[a-f0-9]{24}\.jpg$/);
  const untitled = { ...note, title: '', showCredits: false };
  const template = JSON.stringify(fragmentTemplate(untitled));
  assert.doesNotMatch(template, /Theme by Anglefeint/);
  assert.match(template, /"display":"block"[^}]*"lineClamp":4/);
  const meta = await sharp(await renderSocialImage(untitled)).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ['jpeg', 1200, 630]);
});

test('custom card diagnostics are advisory, de-duplicated and independent of URL extension', async (t) => {
  const warnings = t.mock.method(console, 'warn', () => {});
  const unsupported = { src: '/small.svg', width: 120, height: 120, format: 'svg' };
  checkShareImage(unsupported, 5_000_000);
  checkShareImage(unsupported, 5_000_000);
  assert.equal(warnings.mock.callCount(), 4);
  const messages = warnings.mock.calls.map((c) => c.arguments[0]).join('\n');
  for (const part of ['5 MB', '300×157', 'crop', 'svg']) {
    assert.ok(messages.includes(part));
  }
  checkShareImage({ src: '/wide', width: 1200, height: 630, format: 'jpeg' }, 1_001_000);
  assert.match(warnings.mock.calls.at(-1).arguments[0], /1 MB/);
  assert.equal(imageType('jpg'), 'image/jpeg');
  assert.equal(imageType(undefined), undefined);
  const publicDir = await mkdtemp(path.join(tmpdir(), 'anglefeint-social-'));
  try {
    await writeFile(path.join(publicDir, 'bad.png'), 'invalid');
    const image = await resolveSocialImage({ override: '/bad.png', publicDir, data });
    assert.match(image.src, /bad.png\?v=/);
    assert.equal(image.width, undefined);
    assert.match(warnings.mock.calls.at(-1).arguments[0], /Cannot read/);
  } finally {
    await rm(publicDir, { recursive: true, force: true });
  }
});
