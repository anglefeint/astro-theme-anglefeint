import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { parse } from 'node-html-parser';
import { fragmentFixture } from './fragments-fixture.mjs';
import { prepareCovers, coverFiles } from '../packages/theme/src/covers/prepare.mjs';

test(
  'real Blog/Tag/article output uses persistent covers and article math CSS follows rendered content',
  { timeout: 120000 },
  async () => {
    const fixture = await fragmentFixture();
    try {
      const directory = path.join(fixture.root, 'src/content/blog/en');
      await mkdir(directory, { recursive: true });
      await sharp({ create: { width: 1000, height: 500, channels: 3, background: '#186475' } })
        .png()
        .toFile(path.join(directory, 'cover.png'));
      for (let index = 0; index < 3; index++)
        await writeFile(
          path.join(directory, `post-${index}.${index === 2 ? 'mdx' : 'md'}`),
          `---\ntitle: Post ${index}\ndescription: Cover test\npubDate: '2026-11-${13 - index}'\nheroImage: './cover.png'\ntags: ['cover-test']\n---\nBody\n\n` +
            [
              'Cost \\$50. `$x$`\n\n```html\n<span class="katex">example</span>\n```',
              'Inline $E = mc^2$.',
              '<span data-mdx-result>{1 + 1}</span>\n\n$$\n\\frac{a}{b}\n$$',
            ][index]
        );
      await writeFile(
        path.join(directory, 'no-cover.md'),
        "---\ntitle: No cover\ndescription: No image\npubDate: '2026-11-01'\n---\nPlain text."
      );
      const configFile = path.join(fixture.root, 'astro.config.mjs');
      await writeFile(
        configFile,
        (await readFile(configFile, 'utf8')).replace(
          'defineConfig({',
          "defineConfig({ base: '/notes/',"
        )
      );
      const prepared = await prepareCovers({ root: fixture.root });
      const before = await readFile(
        path.join(fixture.root, 'src/assets/blog/covers/manifest.json')
      );
      await fixture.build({ enabled: false, comments: false });
      const about = parse(await fixture.read('en/about/index.html'));
      assert.ok(about.querySelector('a[data-dl-data][href="/en/dldata/"]'));
      const sitemap = await fixture.read('sitemap-0.xml');
      assert.ok(sitemap.includes('/en/dldata/'));
      assert.ok(!sitemap.includes('/en/data/'));
      const toggle = about.querySelector('[data-about-spotlight-toggle]');
      assert.equal(toggle.getAttribute('aria-pressed'), 'false');
      assert.ok(toggle.hasAttribute('hidden'), 'no-JS action stays hidden');
      const template = about.querySelector('template[data-about-spotlight-template]');
      const spotlight = parse(template.innerHTML).querySelector('[data-cyber-spotlight]');
      assert.equal(spotlight.getAttribute('data-rendering'), 'image');
      const urls = [...spotlight.getAttribute('style').matchAll(/url\("([^"]+)"\)/g)];
      assert.equal(urls.length, 4);
      for (const [, url] of urls) {
        assert.match(url, /^\/notes\/_astro\//);
        assert.ok(
          (await readFile(path.join(fixture.root, 'dist', url.replace(/^\/notes\//, '')))).length >
            0
        );
      }
      for (const file of ['en/blog/index.html', 'en/tags/cover-test/index.html']) {
        const html = parse(await fixture.read(file));
        assert.equal(html.querySelector('[data-cyber-spotlight]'), null);
        assert.ok(html.querySelector('.frontier-dropdown a[href="/en/tags/"]'));
        assert.ok(html.querySelector('.mobile-menu-links a[href="/en/tags/"]'));
        assert.equal(html.querySelector('.blog-controls .tag-shortcut'), null);
        assert.equal(Boolean(html.querySelector('.blog-view-grip')), file === 'en/blog/index.html');
        const images = html.querySelectorAll(
          '.blog-cards template[data-blog-cover] img:not(.blog-cover-hover)'
        );
        const hovers = html.querySelectorAll(
          '.blog-cards template[data-blog-cover] .blog-cover-hover'
        );
        assert.equal(hovers.length, 3);
        for (const image of hovers) {
          assert.match(image.getAttribute('src'), /\.card-.*-hover\.webp$/);
          assert.equal(image.getAttribute('loading'), 'lazy');
          assert.equal(image.getAttribute('fetchpriority'), 'low');
          assert.equal(image.getAttribute('aria-hidden'), 'true');
          assert.ok(html.querySelector('[data-blog-cover-toned]'));
        }
        const fallbacks = html
          .querySelectorAll('.blog-cards noscript')
          .map((node) => parse(node.innerHTML).querySelector('img'));
        assert.equal(fallbacks.length, images.length);
        images.forEach((image, index) =>
          assert.deepEqual(image.attributes, fallbacks[index].attributes)
        );
        assert.equal(images.length, 3);
        assert.equal(
          new Set(images.map((image) => image.getAttribute('sizes'))).size,
          1,
          'all cards use the same responsive image layout'
        );
        assert.match(images[0].getAttribute('sizes'), /400px$/);
        assert.doesNotMatch(images[0].getAttribute('sizes'), /1248px/);
        assert.equal(images.filter((image) => image.getAttribute('loading') === 'eager').length, 2);
        assert.equal(
          images.filter((image) => image.getAttribute('fetchpriority') === 'high').length,
          2
        );
        assert.equal(images[2].getAttribute('loading'), 'lazy');
        for (const image of images) {
          assert.match(image.getAttribute('src'), /^\/notes\/_blog-covers\//);
          assert.match(image.getAttribute('src'), /\.card-.*-normal\.webp$/);
          for (const entry of image.getAttribute('srcset').split(', ')) {
            const src = entry.split(' ')[0];
            const bytes = await readFile(
              path.join(fixture.root, 'dist', src.replace(/^\/notes\//, ''))
            );
            assert.ok(bytes.length > 0, 'prepared card tone is deployed');
          }
          assert.equal(image.getAttribute('srcset').split(', ').length, 5);
          assert.ok(!image.getAttribute('srcset').includes('/_astro/'));
        }
      }
      assert.equal(
        parse(await fixture.read('en/tags/index.html')).querySelector('[data-cyber-spotlight]'),
        null
      );
      for (const file of coverFiles(prepared))
        assert.deepEqual(
          await readFile(path.join(fixture.root, 'dist/_blog-covers', file.file)),
          await readFile(path.join(prepared.generated, file.file))
        );
      for (let index = 0; index < 3; index++) {
        const article = parse(await fixture.read(`en/blog/post-${index}/index.html`));
        const hero = article.querySelector('.hero-base-image');
        assert.match(hero.getAttribute('src'), /^\/notes\/_blog-covers\//);
        assert.doesNotMatch(hero.getAttribute('srcset'), /\.card-/);
        assert.equal(hero.getAttribute('srcset').split(', ').length, 5);
        assert.match(hero.getAttribute('sizes'), /780px/);
        assert.equal(hero.getAttribute('width'), '1000');
        assert.equal(hero.getAttribute('height'), '500');
        assert.equal(hero.getAttribute('loading'), 'eager');
        assert.equal(hero.getAttribute('fetchpriority'), 'high');
        assert.equal(article.querySelector('.hero-canvas, .hero-compare, [data-hero-mode]'), null);
        assert.ok(article.querySelector('.hero-outline'));
        const mathCss = article.querySelector('link[rel="stylesheet"][href*="math."]');
        assert.equal(Boolean(mathCss), index !== 0);
        if (index !== 0) assert.ok(article.querySelector('.anglefeint-math .katex'));
        if (index === 2) assert.equal(article.querySelector('[data-mdx-result]').textContent, '2');
      }
      const plain = parse(await fixture.read('en/blog/no-cover/index.html'));
      assert.equal(plain.querySelector('.hero-base-image'), null);
      assert.equal(plain.querySelector('link[href*="math."]'), null);
      assert.deepEqual(
        await readFile(path.join(fixture.root, 'src/assets/blog/covers/manifest.json')),
        before
      );
    } finally {
      await fixture.close();
    }
  }
);
