import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import vm from 'node:vm';
import { activateBlogCovers } from '../packages/theme/src/scripts/blog-cover-loading.js';

function fixture(view) {
  const browser = { dataset: { view } };
  let activations = 0;
  const templates = Array.from({ length: 3 }, () => {
    const template = {
      active: false,
      closest: () => browser,
      content: {
        cloneNode(deep) {
          assert.equal(deep, true);
          return { src: '/cover.webp', srcset: '/small.webp 400w, /cover.webp 800w' };
        },
      },
      replaceWith(image) {
        assert.equal(image.src, '/cover.webp');
        template.active = true;
        activations++;
      },
    };
    return template;
  });
  browser.querySelectorAll = () => templates.filter((t) => !t.active);
  return { browser, templates, count: () => activations };
}

test('List keeps every cover inert; entering Cards activates each recipe only once', () => {
  const f = fixture('list');
  activateBlogCovers(f.browser);
  assert.equal(f.count(), 0);
  f.browser.dataset.view = 'cards';
  activateBlogCovers(f.browser);
  assert.equal(f.count(), 3);
  activateBlogCovers(f.browser);
  assert.equal(f.count(), 3);
  f.browser.dataset.view = 'list';
  activateBlogCovers(f.browser);
  f.browser.dataset.view = 'cards';
  activateBlogCovers(f.browser);
  assert.equal(f.count(), 3);
});

test('parse-time cover bootstrap honors the restored view and default Cards', async () => {
  const source = await readFile(
    new URL('../packages/theme/src/components/BlogCover.astro', import.meta.url),
    'utf8'
  );
  const script = source.match(/<script is:inline>([\s\S]*?)<\/script>/)[1];
  for (const [view, expected] of [
    ['list', 0],
    ['cards', 1],
  ]) {
    const f = fixture(view);
    vm.runInNewContext(script, {
      document: { currentScript: { previousElementSibling: f.templates[0] } },
    });
    assert.equal(f.count(), expected);
  }
});
