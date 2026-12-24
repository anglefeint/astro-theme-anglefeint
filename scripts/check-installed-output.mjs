import assert from 'node:assert/strict';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { checkArticleAlternates } from './check-article-alternates.mjs';
import sharp from 'sharp';
import { parse } from 'node-html-parser';
export const socialIconNames = [
  'mastodon',
  'twitter',
  'github',
  'youtube',
  'bluesky',
  'linkedin',
  'discord',
  'telegram',
  'instagram',
  'facebook',
  'whatsapp',
  'line',
];

export async function checkInstalledOutput(
  { project, root, read },
  { locale, mode, checkCards, creditedImages }
) {
  if (checkCards) {
    await checkShareCards(project, read);
  }
  await checkArticleAndAbout(read, mode);
  for (const lang of ['en', 'zh', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru', 'zh-hant']) {
    await checkLanguage({ project, read, creditedImages }, lang, locale, mode);
  }
  await checkSearchAndTags(root, read, locale);
  await checkHome(read, locale, mode);

  assert.match(await read(`dist/${locale}/rss.xml`), /<rss/);
  const partial = await read('dist/zh/blog/partial-translation/index.html');
  assert.doesNotMatch(partial, /hreflang="en"/);
  await checkArticleAlternates(project, locale);
  if (mode === 'never') {
    await assert.rejects(read(`dist/${locale}/about/index.html`), { code: 'ENOENT' });
  }
}
async function checkShareCards(project, read) {
  const cards = new Map();
  for (const page of [
    'blog/share-public',
    'blog/share-local',
    'fragments/Share001',
    'fragments/Share002',
    'blog',
  ]) {
    const head = parse(await read('dist/en/' + page + '/index.html'));
    function meta(key) {
      const tags = head.querySelectorAll(
        `meta[${key.startsWith('og:') ? 'property' : 'name'}="${key}"]`
      );
      assert.equal(tags.length, 1, page + ' ' + key);
      return tags[0].getAttribute('content');
    }
    const image = meta('og:image');
    assert.match(
      image,
      page === 'fragments/Share002'
        ? /\/_social\/[a-f0-9]{24}\.jpg$/
        : /\/_social\/custom\/[a-f0-9]{24}\.jpg$/
    );
    cards.set(page, image);
    const output = await readFile(path.join(project, 'dist', new URL(image).pathname));
    const dimensions = await sharp(output).metadata();
    assert.deepEqual([dimensions.format, dimensions.width, dimensions.height], ['jpeg', 1200, 630]);
    assert.ok(output.length <= 500_000);
    assert.equal(meta('og:image:secure_url'), image);
    assert.equal(meta('twitter:image'), image);
    assert.equal(meta('og:image:type'), 'image/jpeg');
    assert.equal(meta('og:image:width'), String(dimensions.width));
    assert.equal(meta('og:image:height'), String(dimensions.height));
  }
  assert.equal(cards.get('blog/share-public'), cards.get('blog/share-local'));
  assert.equal(cards.get('fragments/Share001'), cards.get('blog'));
}

async function checkArticleAndAbout(read, mode) {
  const guest = parse(await read('dist/en/blog/guest-author/index.html'));
  const backTop = guest.querySelector('[data-back-to-top]');
  assert(backTop, 'installed articles include the shared back-to-top control');
  assert.equal(backTop.getAttribute('data-back-to-top-layout'), 'article');
  assert.equal(backTop.getAttribute('tabindex'), '-1');
  const guestSchema = guest
    .querySelectorAll('script[type="application/ld+json"]')
    .flatMap((node) => JSON.parse(node.textContent))
    .find((item) => item['@type'] === 'BlogPosting');
  assert.equal(
    guest.querySelector('.ai-article-author').textContent.replace(/\s+/g, ' ').trim(),
    'by Guest Writer'
  );
  assert.equal(guest.querySelector('.ai-article-author a'), null);
  assert.equal(guestSchema.author.name, 'Guest Writer');
  assert.equal(guestSchema.author.url, undefined);
  for (const extension of ['md', 'mdx']) {
    const mathHtml = await read(`dist/en/blog/math-${extension}/index.html`);
    assert.match(mathHtml, /anglefeint-math-inline/);
    assert.match(mathHtml, /<mfrac>/);
    assert.match(mathHtml, /data-pagefind-ignore/);
    assert.match(mathHtml, /\$literal\$/);
    assert.match(mathHtml, /Cost \$50 and \$100/);
    assert.match(mathHtml, /href="[^"]*math[^"/]*\.css"/);
  }
  if (mode === 'always') {
    const aboutHtml = await read('dist/en/about/index.html');
    assert(aboutHtml.includes('ABOUT_LINE_ONE\n\nABOUT_LINE_TWO'));
    assert(aboutHtml.includes('SIGNATURE_ONE\nSIGNATURE_TWO'));
    const aboutDoc = parse(aboutHtml);
    assert.equal(aboutDoc.querySelectorAll('[data-about-action]').length, 3);
    assert(aboutDoc.querySelector('#about-reading-window .about-window-bar'));
    assert(aboutDoc.querySelector('.hacker-sidebar [data-about-open]'));
    assert(aboutDoc.querySelector('[data-about-restore]'));
    assert.equal(aboutDoc.querySelector('main [data-about-restore]'), null);
  }
}
async function checkLanguage({ project, read, creditedImages }, lang, locale, mode) {
  const listHead = parse(await read(`dist/${lang}/blog/index.html`));
  assert.match(
    new URL(listHead.querySelector('meta[property="og:image"]').getAttribute('content')).pathname,
    /^\/_social\/custom\/[a-f0-9]{24}\.jpg$/
  );
  const html = await read(`dist/${lang}/blog/installed-default/index.html`);
  const articleDoc = parse(html);
  const byline = articleDoc.querySelector('.ai-article-author');
  assert(byline);
  const authorLink = byline.querySelector('a');
  const articleSchema = articleDoc
    .querySelectorAll('script[type="application/ld+json"]')
    .flatMap((node) => JSON.parse(node.textContent))
    .find((item) => item['@type'] === 'BlogPosting');
  if (mode === 'always') {
    assert.equal(authorLink.getAttribute('href'), `/${lang}/about/`);
    assert.equal(authorLink.textContent.trim(), articleSchema.author.name);
    assert.equal(new URL(articleSchema.author.url).pathname, `/${lang}/about/`);
  } else {
    assert.equal(authorLink, null);
    assert.equal(articleSchema.author.url, undefined);
  }
  for (const page of [
    html,
    await read(`dist/${lang}/blog/index.html`),
    await read(`dist/${mode === 'never' && lang === locale ? '' : lang + '/'}index.html`),
    ...(mode === 'always' ? [await read(`dist/${lang}/about/index.html`)] : []),
  ]) {
    checkPageLinks(page, mode);
  }
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
  assert(footer?.includes('CUSTOM_FOOTER_SENTINEL'));
  assert.equal(
    footer.includes('href="https://github.com/anglefeint/astro-theme-anglefeint"'),
    mode === 'always'
  );
  assert.equal(footer.includes('href="https://astro.build/"'), mode === 'always');
  const og = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(og && new URL(og).pathname.startsWith('/_social/'));
  const png = await readFile(path.join(project, 'dist', new URL(og).pathname));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  if (mode === 'always') {
    creditedImages.set(lang, { og, png });
  } else {
    const credited = creditedImages.get(lang);
    assert.notEqual(og, credited.og, 'credit toggle must change the generated URL');
    function pixels(image, region) {
      return sharp(image).extract(region).raw().toBuffer();
    }
    const top = { left: 0, top: 0, width: 1200, height: 490 };
    const credit = { left: 850, top: 520, width: 300, height: 65 };
    assert.deepEqual(await pixels(png, top), await pixels(credited.png, top));
    assert.notDeepEqual(await pixels(png, credit), await pixels(credited.png, credit));
  }
  assert.ok(html.includes(`name="twitter:image" content="${og}"`));
  assert.ok(html.includes(`"image":["${og}"]`));
}

function checkPageLinks(page, mode) {
  assert.equal((page.match(/data-ga-id="G-TEST123456"/g) || []).length, mode === 'always' ? 1 : 0);
  assert.equal(page.includes('googletagmanager.com'), mode === 'always');
  assert.equal((page.match(/aria-label="Custom social"/g) || []).length, mode === 'always' ? 2 : 0);
  if (mode === 'always') {
    for (const name of socialIconNames) {
      assert.equal((page.match(new RegExp(`aria-label="${name}"`, 'g')) || []).length, 2);
    }
    assert.equal((page.match(/src="\/share-test.png"/g) || []).length, 2);
    assert.equal((page.match(/aria-label="Text social"/g) || []).length, 2);
  }
}

async function checkSearchAndTags(root, read, locale) {
  assert.match(
    await read('dist/en/blog/share-public/index.html'),
    /property="og:image" content="[^"]+\/_social\/custom\/[a-f0-9]{24}\.jpg"/
  );
  assert.match(
    await read('dist/en/blog/share-local/index.html'),
    /property="og:image" content="[^"]+\/_social\/custom\/[a-f0-9]{24}\.jpg"/
  );
  const searchManifest = JSON.parse(await read('dist/pagefind/anglefeint.json'));
  assert.ok(
    searchManifest.languages.some(
      (l) =>
        l.toLowerCase() ===
        ({ zh: 'zh-CN', 'pt-br': 'pt-BR', 'zh-hant': 'zh-Hant' }[locale] || locale).toLowerCase()
    )
  );
  assert.match(await read('dist/pagefind/pagefind.js'), /search/);
  assert.doesNotMatch(
    await read('dist/en/blog/search-excluded/index.html'),
    /data-anglefeint-search/
  );
  const tagDirectory = await read(`dist/${locale}/tags/index.html`);
  assert.match(tagDirectory, /Anglefeint/);
  assert.doesNotMatch(tagDirectory, /hreflang=/);
  const tagPage = await read(`dist/${locale}/tags/~416e676c656665696e74/2/index.html`);
  assert.ok(tagPage.includes(`href="/${locale}/tags/~416e676c656665696e74/"`));
  assert.doesNotMatch(tagPage, /data-anglefeint-search|hreflang=/);
  for (const slug of ['~432b2b', '~4323', '~e4b8ade69687', '~417374726f', 'astro']) {
    assert.match(await read(`dist/en/tags/${slug}/index.html`), /Special tag fixture/);
  }
  assert.ok(
    (await read('dist/fr/tags/index.html')).includes(
      (await loadProjectModule(path.join(root, 'packages/theme/src/i18n/messages.ts')))
        .DEFAULT_MESSAGES[locale].blog.noTags
    )
  );
  assert.match(tagPage, /<option value="\/fr\/tags\/"/);
  assert.doesNotMatch(await read('dist/fr/blog/index.html'), /class="tag-links/);
}
async function checkHome(read, locale, mode) {
  const homePath = mode === 'always' ? `${locale}/index.html` : 'index.html';
  const redirectPath = mode === 'always' ? 'index.html' : `${locale}/index.html`;
  const home = await read(`dist/${homePath}`);
  assert.ok(
    home.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1] ===
      (locale === 'zh' ? '安装版中文标题' : 'INSTALLED_EN_HEADING')
  );
  assert.ok(home.includes(locale === 'zh' ? '安装版中文信号' : 'INSTALLED_SHARED_SIGNAL'));
  const customHome = await read('dist/fr/index.html');
  assert.equal(
    customHome.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1],
    '&lt;b&gt;Jardin &amp; numérique&lt;/b&gt;'
  );
  assert.ok(customHome.includes('INSTALLED_SHARED_SIGNAL'));
  assert.ok(!/<h1\b[^>]*><b>/.test(customHome));
  if (mode === 'always') {
    for (const page of [
      home,
      await read(`dist/${locale}/about/index.html`),
      await read(`dist/${locale}/blog/index.html`),
    ]) {
      checkSocialLinks(page, locale);
    }
  } else {
    assert.doesNotMatch(home, /rel="[^"]*\bme\b/);
  }
  assert.doesNotMatch(home, /data-music-deck|music-deck\.css|music\/controller/);
  const redirect = await read(`dist/${redirectPath}`);
  assert.doesNotMatch(home, /name="robots" content="noindex/);
  assert.ok(!home.includes('content="SITE_DESCRIPTION_SENTINEL"'));
  if (locale === 'zh') {
    assert.ok(home.includes('content="CUSTOM_ZH_DESCRIPTION"'));
  }
  assert.match(redirect, /noindex, follow/);
  assert.match(redirect, /http-equiv="refresh"/);
  const canonical = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical);
  assert.equal(new URL(canonical).pathname, mode === 'always' ? `/${locale}/` : '/');
  assert.ok(home.includes(`hreflang="x-default" href="${canonical}"`));
  assert.ok(redirect.includes(`rel="canonical" href="${canonical}"`));
  const sitemap = await read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
  const excluded = new URL(mode === 'always' ? '/' : `/${locale}/`, canonical).href;
  assert.ok(!sitemap.includes(`<loc>${excluded}</loc>`));
}
function checkSocialLinks(page, locale) {
  for (const [label, expected] of [
    ['mastodon', locale === 'en' ? 'me nofollow noopener noreferrer' : 'noopener noreferrer'],
    ['github', 'noopener noreferrer'],
    ['Custom social', 'me noopener noreferrer'],
    ['Text social', 'nofollow noopener noreferrer'],
  ]) {
    const anchors = [...page.matchAll(/<a\b[^>]*>/g)]
      .map((match) => match[0])
      .filter((tag) => tag.includes(`aria-label="${label}"`));
    assert.equal(anchors.length, 2, `header/footer ${label}`);
    for (const anchor of anchors) {
      assert.ok(anchor.includes(`rel="${expected}"`), anchor);
    }
  }
}
