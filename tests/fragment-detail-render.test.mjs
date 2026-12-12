import test from 'node:test';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'node-html-parser';
import { fragmentFixture, fragmentLocales } from './fragments-fixture.mjs';

test(
  'dedicated fragment pages retain content, SEO, translations and discussion identity',
  { timeout: 240000 },
  async () => {
    const fixture = await fragmentFixture();
    try {
      await rm(path.join(fixture.root, 'src/content/fragments/zh/First001.md'));
      await writeFile(
        path.join(fixture.root, 'src/content/fragments/en/Third003.md'),
        '---\nid: Third003\ntitle: A titled fragment\npubDate: 2026-11-12T10:00:00Z\n---\nA unique **thought** with &amp; entities.'
      );
      await writeFile(
        path.join(fixture.root, 'src/content/fragments/en/Second02.md'),
        '---\nid: Second02\npubDate: 2026-11-11\nogImage: https://example.org/custom.jpg\n---\nCustom image.'
      );
      await writeFile(
        path.join(fixture.root, 'src/content/fragments/en/Empty001.md'),
        '---\nid: Empty001\npubDate: 2026-11-09\n---\n![](https://example.org/pic.png)'
      );
      await fixture.build({
        site: { ogImage: 'https://example.org/default.jpg' },
        extra: { socialImage: { enabled: true } },
      });
      const imageOf = (doc) =>
        doc.querySelector('meta[property="og:image"]').getAttribute('content');
      assert.equal(
        imageOf(parse(await fixture.read('en/fragments/Second02/index.html'))),
        'https://example.org/custom.jpg'
      );
      assert.equal(
        imageOf(parse(await fixture.read('en/fragments/Empty001/index.html'))),
        'https://example.org/default.jpg'
      );
      for (const locale of fragmentLocales) {
        const doc = parse(await fixture.read(`${locale}/fragments/Third003/index.html`));
        const canonical = doc.querySelector('link[rel="canonical"]').getAttribute('href');
        assert(canonical.endsWith(`/${locale}/fragments/Third003/`));
        assert.equal(doc.querySelectorAll('[data-fragment-id]').length, 1);
        assert.equal(
          doc.querySelector('a.fragment-date'),
          null,
          'detail date does not link to itself'
        );
        assert(doc.querySelector('span.fragment-date time[datetime]'));
        assert.equal(doc.querySelector('[data-fragment-link]'), null);
        assert.equal(doc.querySelector('[data-fragment-id]').getAttribute('id'), 'Third003');
        assert.equal(doc.querySelector('[data-fragment-index]'), null);
        assert.equal(
          doc.querySelector('[data-machine-page="fragments"]'),
          null,
          'detail must not duplicate feed machine exports'
        );
        assert.equal(doc.querySelector('[data-pagination-component]'), null);
        assert.equal(
          doc.querySelector('[data-fragment-comments]').getAttribute('data-fragment-term'),
          'fragment/Third003'
        );
        assert.equal(
          doc.querySelector('.fragment-back').getAttribute('href'),
          `/${locale}/fragments/#Third003`
        );
        assert.equal(
          doc.querySelector('[data-link-actions]').getAttribute('data-href'),
          `/${locale}/fragments/Third003/`
        );
        assert.equal(doc.querySelectorAll('link[hreflang]').length, 10);
        assert.equal(
          doc.querySelector('meta[property="og:type"]').getAttribute('content'),
          'article'
        );
        assert.equal(
          doc.querySelector('meta[property="og:url"]').getAttribute('content'),
          canonical
        );
        const schemas = doc
          .querySelectorAll('script[type="application/ld+json"]')
          .map((node) => JSON.parse(node.textContent));
        assert(
          schemas.some(
            (schema) =>
              schema['@type'] === 'BlogPosting' &&
              schema.mainEntityOfPage === canonical &&
              schema.datePublished === '2026-11-12T10:00:00.000Z'
          )
        );
      }
      const titled = parse(await fixture.read('en/fragments/Third003/index.html'));
      assert(titled.querySelector('title').textContent.startsWith('A titled fragment |'));
      assert.equal(
        titled.querySelector('.fragment-card h1').textContent.trim(),
        'A titled fragment'
      );
      assert.equal(titled.querySelector('.fragments-heading h1'), null);
      assert.equal(
        titled.querySelector('meta[name="description"]').getAttribute('content'),
        'A unique thought with & entities.'
      );
      const untitled = parse(await fixture.read('en/fragments/First001/index.html'));
      assert.notEqual(imageOf(untitled), imageOf(titled));
      for (const page of [titled, untitled]) {
        const url = new URL(imageOf(page));
        assert.match(url.pathname, /^\/_social\/[a-f0-9]{24}\.jpg$/);
        assert.equal(
          page.querySelector('meta[name="twitter:image"]').getAttribute('content'),
          url.href
        );
        assert((await fixture.read(url.pathname.slice(1))).length > 0);
      }
      assert(untitled.querySelector('title').textContent.includes('en First001 body.'));
      assert.equal(
        untitled.querySelector('h1'),
        null,
        'untitled notes have no placeholder heading'
      );
      assert.equal(untitled.querySelector('.fragment-title'), null);
      assert(
        untitled
          .querySelector('[data-link-actions]')
          .getAttribute('data-title')
          .includes('en First001 body.')
      );
      assert.equal(untitled.querySelector('link[hreflang="zh-CN"]'), null);
      assert.equal(
        untitled.querySelector('select option[value="/zh/fragments/"]')?.getAttribute('value'),
        '/zh/fragments/'
      );
      const feed = parse(await fixture.read('en/fragments/index.html'));
      assert.equal(imageOf(feed), 'https://example.org/default.jpg');
      assert.equal(
        feed.querySelector('[data-fragment-link]').getAttribute('href'),
        '/en/fragments/Third003/'
      );
      assert(feed.querySelector('[data-fragment-index]'), 'legacy hash lookup remains available');
      assert.equal(
        parse(await fixture.read('en/fragments/2/index.html')).querySelectorAll(
          '[data-fragment-id]'
        ).length,
        2
      );
      assert((await fixture.read('sitemap-0.xml')).includes('/en/fragments/First001/'));
      await assert.rejects(fixture.read('zh/fragments/First001/index.html'), { code: 'ENOENT' });
      await assert.rejects(fixture.read('en/fragments/Unknown0/index.html'), { code: 'ENOENT' });
    } finally {
      await fixture.close();
    }
  }
);
