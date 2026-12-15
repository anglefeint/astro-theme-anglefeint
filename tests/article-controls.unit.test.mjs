import test from 'node:test';
import assert from 'node:assert/strict';
import { initMobileTools } from '../packages/theme/src/scripts/blogpost/mobile/index.js';
import { initPostInteractions } from '../packages/theme/src/scripts/blogpost/interactions.js';

function element(props = {}) {
  return Object.assign(new globalThis.EventTarget(), {
    dataset: {},
    classList: { add() {}, remove() {} },
    setAttribute(key, value) {
      this[key] = value;
    },
    removeAttribute(key) {
      delete this[key];
    },
    append(child) {
      this.child = child;
    },
    remove() {
      this.removed = true;
    },
    getBoundingClientRect: () => ({ top: 0 }),
    ...props,
  });
}

function page(t, selectors) {
  const media = element({ matches: true });
  globalThis.window = element({
    matchMedia: () => media,
    innerHeight: 800,
    setTimeout(fn, delay) {
      this.timer = { fn, delay };
    },
    clearTimeout() {},
  });
  globalThis.document = element({
    body: element(),
    querySelector: (selector) => selectors[selector],
    querySelectorAll: () => [],
    createElement: () => element({ style: { setProperty() {} } }),
    createComment: () => ({
      replaceWith(node) {
        node.restored = true;
      },
    }),
  });
  t.after(() => {
    delete globalThis.document;
    delete globalThis.window;
  });
  return media;
}

test('outline works without sharing, tracks the parent of a subsection and restores desktop controls', (t) => {
  const links = ['one', 'sub', 'two'].map((id) => element({ hash: '#' + id }));
  const chapters = [[links[0], links[1]], [links[2]]].map((group) => ({
    contains: (link) => group.includes(link),
  }));
  const nav = element({
    querySelectorAll: (selector) => (selector.startsWith(':scope') ? chapters : links),
    getAttribute: () => '目录',
    prepend(title) {
      this.title = title;
    },
    clientHeight: 200,
    scrollTop: 0,
  });
  const toc = element({
    open: true,
    before() {},
    contains: () => false,
    querySelector: (selector) => (selector === 'nav' ? nav : element()),
  });
  const media = page(t, { '.ai-article-toc': toc });
  globalThis.document.getElementById = (id) => ({
    getBoundingClientRect: () => ({ top: { one: -100, sub: 100, two: 600 }[id] }),
  });
  const dispose = initMobileTools();
  assert.equal(globalThis.document.body.child.child, toc);
  assert.equal(toc.open, false);
  toc.open = true;
  toc.dispatchEvent(new globalThis.Event('toggle'));
  assert.equal(links[1]['aria-current'], 'location');
  assert.equal(nav.title.child.textContent, '01 / 02');
  assert.equal(globalThis.window.timer.delay, 6000);
  globalThis.window.timer.fn();
  assert.equal(toc.open, false);
  media.matches = false;
  media.dispatchEvent(new globalThis.Event('change'));
  assert.equal(toc.restored, true);
  assert.equal(toc.open, true);
  assert.equal(links[1]['aria-current'], undefined);
  dispose();
});

test('replay stays disabled until the visible intro finishes', async (t) => {
  const button = element();
  const article = element();
  page(t, { '.ai-regenerate': button, '.ai-article': article });
  let finish;
  const dispose = initPostInteractions(
    false,
    () =>
      new Promise((resolve) => {
        finish = resolve;
      })
  );
  button.dispatchEvent(new globalThis.Event('click'));
  const reset = globalThis.window.timer.fn();
  assert.equal(button.disabled, true);
  finish();
  await reset;
  assert.equal(button.disabled, false);
  dispose();
});
