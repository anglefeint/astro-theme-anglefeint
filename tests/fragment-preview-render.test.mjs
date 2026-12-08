import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';
import sharp from 'sharp';
import { parse } from 'node-html-parser';
import { fragmentFixture } from './fragments-fixture.mjs';
import { prepareCovers } from '../packages/theme/src/covers/prepare.mjs';

test(
  'homepage build previews local/public images and code through the actual content pipeline',
  { timeout: 180000 },
  async () => {
    const fixture = await fragmentFixture();
    assert.equal(path.dirname(fixture.root), process.cwd());
    try {
      const content = path.join(fixture.root, 'src/content/fragments/en');
      const image = await sharp({
        create: { width: 32, height: 20, channels: 3, background: '#60ff80' },
      })
        .png()
        .toBuffer();
      await writeFile(path.join(content, 'preview-local.png'), image);
      await mkdir(path.join(fixture.root, 'public/images'), { recursive: true });
      await writeFile(path.join(fixture.root, 'public/images/preview-public.png'), image);
      for (const [id, date, body] of [
        ['Third003', '2026-11-12', '![](./preview-local.png)'],
        [
          'Second02',
          '2026-11-11',
          '```js\nconst x = 1;\n  console.log("<script>safe</script>");\n```',
        ],
        [
          'First001',
          '2026-11-10',
          '<img src="/images/preview-public.png" alt="Public photo">\n\n<pre><code>first\n  second</code></pre>',
        ],
      ]) {
        await writeFile(
          path.join(content, `${id}.md`),
          `---\nid: '${id}'\npubDate: '${date}'\n---\n\n${body}\n`
        );
      }
      await writeFile(
        path.join(content, 'Older004.md'),
        '---\nid: Older004\npubDate: 2026-11-09\n---\nOlder preview content.'
      );
      for (const [id, date] of [
        ['Older005', '2026-11-08'],
        ['Older006', '2026-11-07'],
        ['Older007', '2026-11-06'],
      ]) {
        await writeFile(
          path.join(content, `${id}.md`),
          `---\nid: ${id}\npubDate: ${date}\n---\nOlder preview content.`
        );
      }
      await prepareCovers({ root: fixture.root });
      await fixture.build({ comments: false });
      const doc = parse(await fixture.read('en/index.html'), {
        blockTextElements: { script: true, style: true },
      });
      const entries = doc.querySelectorAll('.fragment-signal-entry');
      assert.equal(entries.length, 6);
      const localImage = entries[0].querySelector('.fragment-signal-thumbnail');
      assert(localImage);
      assert.equal(localImage.getAttribute('alt'), '');
      assert.equal(localImage.getAttribute('loading'), 'lazy');
      assert(!localImage.getAttribute('src').includes('__ASTRO_IMAGE_'));
      assert(!localImage.getAttribute('src').includes('./preview-local.png'));
      const pathname = new URL(localImage.getAttribute('src'), 'https://example.com').pathname;
      await access(path.join(fixture.root, 'dist', decodeURIComponent(pathname)));
      assert.match(
        entries[1].querySelector('pre code').textContent,
        /const x = 1;\n {2}console\.log/
      );
      assert.equal(entries[1].querySelector('script'), null);
      assert.match(entries[2].querySelector('img').getAttribute('src'), /^\/_blog-covers\//);
      assert.equal(entries[2].querySelector('img').getAttribute('width'), '32');
      assert.match(entries[2].querySelector('img').getAttribute('srcset'), /32w$/);
      assert.equal(entries[2].querySelector('pre code').textContent, 'first\n  second');
      for (const entry of entries) assert.equal(entry.querySelector('a'), null);
      assert.equal(entries[0].getAttribute('href'), '/en/fragments/Third003/');
      const root = doc.querySelector('[data-fragment-signal]');
      assert.equal(root.getAttribute('data-preview-total'), '7');
      assert(root.querySelector('[data-signal-pager]'));
      assert.equal(root.querySelector('[data-signal-page-total]').textContent, '2');
      assert.equal(
        root.querySelector('.fragment-signal-footer').querySelector('.fragment-signal-scroll'),
        null
      );
      assert.equal(root.querySelector('[data-signal-go]').getAttribute('type'), 'submit');
      assert(root.querySelector('[data-signal-go]').getAttribute('aria-label'));
      assert(root.querySelector('[data-signal-go] svg'));
      assert(root.querySelector('.fragment-signal-page-caret'));
      assert.equal(root.querySelector('[data-signal-page]').getAttribute('enterkeyhint'), 'go');
      assert.equal(
        root.querySelector('.fragment-signal-archive').getAttribute('href'),
        '/en/fragments/'
      );
      const second = JSON.parse(await fixture.read('en/fragments/preview/2.json'));
      assert.equal(second.totalPages, 2);
      assert.equal(second.totalCount, 7);
      assert.equal(second.entries.length, 1);
      assert.equal(second.entries[0].href, '/en/fragments/Older007/');
      assert.equal(second.entries[0].preview.text, 'Older preview content.');
      const first = JSON.parse(await fixture.read('en/fragments/preview/1.json'));
      assert(first.entries[0].preview.image.src.includes('_blog-covers/'));
      assert(first.entries[1].preview.code.includes('const x = 1;'));
      assert(!(await fixture.read('sitemap-0.xml')).includes('/fragments/preview/'));
    } finally {
      await fixture.close();
    }
  }
);
