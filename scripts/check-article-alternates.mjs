import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'parse5';

const languageTags = { en: 'en', 'zh-hant': 'zh-Hant', ja: 'ja', ko: 'ko', es: 'es' };
const ogTags = { en: 'en_US', 'zh-hant': 'zh_TW', ja: 'ja_JP', ko: 'ko_KR', es: 'es_ES' };
function walk(node) {
  return [node, ...(node.childNodes ?? []).flatMap(walk)];
}
function attrs(node) {
  return Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
}

export const articleAlternateFixtures = [
  ['seo-zh-hant-only', ['zh-hant']],
  ['seo-zh-hant-ja', ['zh-hant', 'ja']],
  ['seo-en-zh-hant', ['en', 'zh-hant']],
  ['seo-all', ['en', 'zh-hant', 'ja', 'ko', 'es']],
];

export async function checkArticleAlternates(
  project,
  defaultLocale,
  published = Object.keys(languageTags)
) {
  for (const [slug, fixture] of articleAlternateFixtures) {
    const locales = fixture.filter((code) => published.includes(code));
    let expectedLinks;
    for (const locale of locales) {
      const html = await readFile(
        path.join(project, `dist/${locale}/blog/${slug}/index.html`),
        'utf8'
      );
      const nodes = walk(parse(html));
      const links = nodes.filter((node) => node.tagName === 'link').map(attrs);
      const canonical = links.find((link) => link.rel === 'canonical')?.href;
      assert(canonical, `${slug}: canonical exists`);
      const origin = new URL(canonical).origin;
      assert.equal(new URL(canonical).pathname, `/${locale}/blog/${slug}/`);
      const alternates = links.filter((link) => link.hreflang);
      const expected = locales.map((code) => [
        languageTags[code],
        `${origin}/${code}/blog/${slug}/`,
      ]);
      if (locales.includes(defaultLocale)) {
        expected.push(['x-default', `${origin}/${defaultLocale}/blog/${slug}/`]);
      }
      const actual = alternates.map((link) => [link.hreflang, link.href]).sort();
      assert.deepEqual(actual, expected.sort(), `${locale}/${slug}: only real translations`);
      if (expectedLinks) {
        assert.deepEqual(actual, expectedLinks, `${slug}: reciprocal links`);
      }
      expectedLinks = actual;
      const og = nodes
        .filter((node) => node.tagName === 'meta')
        .map(attrs)
        .filter((meta) => meta.property === 'og:locale:alternate')
        .map((meta) => meta.content)
        .sort();
      assert.deepEqual(
        og,
        locales
          .filter((code) => code !== locale)
          .map((code) => ogTags[code])
          .sort()
      );
      const options = nodes.filter((node) => node.tagName === 'option').map(attrs);
      for (const code of published) {
        const href = locales.includes(code) ? `/${code}/blog/${slug}/` : `/${code}/blog/`;
        assert(
          options.some((option) => option.value === href),
          `${locale}/${slug}: menu ${code}`
        );
      }
    }
  }
}
