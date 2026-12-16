import { installFrameQueue } from './fixtures/scheduled-ui.mjs';
/* global EventTarget, Event, setImmediate, setTimeout, clearTimeout, window */
import test from 'node:test';
import assert from 'node:assert/strict';
import { initLinkActions } from '../packages/theme/src/scripts/link-actions.js';
import { initArticleChrome } from '../packages/theme/src/scripts/blogpost/chrome.js';

class Node extends EventTarget {
  constructor() {
    super();
    this.dataset = {};
    this.attrs = new Map();
    this.children = [];
  }
  setAttribute(key, value) {
    this.attrs.set(key, value);
  }
  removeAttribute(key) {
    this.attrs.delete(key);
    if (key === 'data-copied') {
      delete this.dataset.copied;
    }
  }
  replaceChildren() {
    this.children = [];
    this.textContent = '';
  }
  append(node) {
    this.children.push(node);
  }
  focus() {
    this.focused = true;
  }
  select() {
    this.selected = true;
  }
}
function tick() {
  return new Promise((resolve) => setImmediate(resolve));
}

test('shared link actions keep sharing visible with menu fallback, cancellation, failure and cleanup', async () => {
  const names = ['window', 'document', 'navigator'];
  const previous = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
  const { window, document, navigator, root, nodes, labels, copied, shared, menus, init } =
    createLinkFixture();
  for (const [name, value] of Object.entries({ window, document, navigator })) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }
  try {
    await verifySharing({ init, nodes, menus, copied, navigator, shared });
    navigator.share = async () => {
      throw new Error('Unavailable');
    };
    nodes.share.dispatchEvent(new Event('click'));
    await tick();
    assert.equal(nodes.feedback.textContent, labels.shareFailed);
    navigator.clipboard.writeText = async () => {
      throw new Error('Denied');
    };
    nodes.copy.dispatchEvent(new Event('click'));
    await tick();
    assert.equal(nodes.feedback.children[0].value, copied[0]);
    assert.equal(nodes.feedback.children[0].selected, true);
    navigator.canShare = () => false;
    init();
    assert.equal(nodes.share.hidden, false);
    nodes.share.dispatchEvent(new Event('click'));
    await tick();
    assert.equal(menus.length, 2);
    assert.equal(copied.length, 1);
    navigator.clipboard.writeText = async (value) => copied.push(value);
    navigator.canShare = () => {
      throw new Error('Policy');
    };
    init();
    assert.equal(nodes.share.hidden, false);
    nodes.share.dispatchEvent(new Event('click'));
    await tick();
    assert.equal(menus.length, 3);
    assert.equal(copied.length, 1);
    delete root.dataset.shareMenuSkin;
    init();
    nodes.share.dispatchEvent(new Event('click'));
    await tick();
    assert.equal(menus.at(-1)[4], undefined, 'ordinary article controls do not request decoration');
    let finishCopy,
      pendingCopies = 0;
    navigator.clipboard.writeText = () =>
      new Promise((resolve) => {
        pendingCopies++;
        finishCopy = resolve;
      });
    nodes.copy.dispatchEvent(new Event('click'));
    nodes.share.dispatchEvent(new Event('click'));
    nodes.copy.dispatchEvent(new Event('click'));
    assert.equal(menus.length, 4, 'pending copy blocks a concurrent menu action');
    assert.equal(pendingCopies, 1, 'both buttons share one pending-operation guard');
    document.dispatchEvent(new Event('astro:before-swap'));
    assert.equal(nodes.copy.hidden, true);
    finishCopy();
    await tick();
    assert.equal(nodes.share.dataset.copied, undefined, 'late copy cannot update disposed UI');
    assert.equal(nodes.status.textContent, '');
    init();
    window.dispatchEvent(new Event('pagehide'));
    assert.equal(nodes.copy.hidden, true);
  } finally {
    window.dispatchEvent(new Event('pagehide'));
    names.forEach((name, i) =>
      previous[i] ? Object.defineProperty(globalThis, name, previous[i]) : delete globalThis[name]
    );
  }
});

test('article spacing follows wrapped header height and disposes its observer', () => {
  const names = ['window', 'document', 'ResizeObserver'];
  const previous = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
  let height = 56,
    observer;
  const values = new Map();
  const toastValues = new Map();
  const viewport = new EventTarget();
  const { flushFrames } = installFrameQueue(viewport);
  const toast = {
    style: {
      getPropertyValue: (key) => toastValues.get(key) || '',
      getPropertyPriority: () => '',
      setProperty: (key, value) => toastValues.set(key, value),
      removeProperty: (key) => toastValues.delete(key),
    },
  };
  const header = { getBoundingClientRect: () => ({ height }) };
  const main = {
    style: {
      getPropertyValue: (key) => values.get(key) || '',
      getPropertyPriority: () => '',
      setProperty: (key, value) => values.set(key, value),
      removeProperty: (key) => values.delete(key),
    },
  };
  Object.assign(globalThis, {
    window: viewport,
    document: {
      querySelector: (selector) =>
        ({ 'body > header': header, 'main.ai-content': main, '.ai-stage-toast': toast })[selector],
    },
    ResizeObserver: class {
      constructor(callback) {
        this.callback = callback;
        observer = this;
      }
      observe(target) {
        assert.equal(target, header);
      }
      disconnect() {
        this.disconnected = true;
      }
    },
  });
  try {
    const dispose = initArticleChrome();
    assert.equal(values.get('--article-nav-height'), '56px');
    assert.equal(toastValues.get('--article-nav-height'), '56px');
    height = 112;
    observer.callback();
    flushFrames();
    assert.equal(values.get('--article-nav-height'), '112px');
    assert.equal(toastValues.get('--article-nav-height'), '112px');
    height = 128;
    const cachedObserver = observer;
    window.dispatchEvent(new Event('pageshow'));
    flushFrames();
    assert.equal(values.get('--article-nav-height'), '128px');
    assert.equal(toastValues.get('--article-nav-height'), '128px');
    assert.equal(observer, cachedObserver);
    dispose();
    height = 144;
    window.dispatchEvent(new Event('pageshow'));
    flushFrames();
    assert.equal(observer.disconnected, true);
    assert.equal(values.size, 0);
    assert.equal(toastValues.size, 0);
  } finally {
    names.forEach((name, i) =>
      previous[i] ? Object.defineProperty(globalThis, name, previous[i]) : delete globalThis[name]
    );
  }
});

function createLinkFixture() {
  const window = new EventTarget();
  window.location = {
    href: 'https://example.org/zh/fragments/3/?_fragment_jump=Stable01#Other001',
  };
  window.setTimeout = setTimeout;
  window.clearTimeout = clearTimeout;
  const document = new EventTarget();
  const root = new Node();
  const labels = {
    copy: 'Copy',
    share: 'Share',
    copied: 'Copied',
    failed: 'Manual copy',
    shareFailed: 'Share failed',
  };
  root.dataset = {
    href: '/zh/fragments/#Stable01',
    title: 'Fragment title',
    labels: JSON.stringify(labels),
    feedbackId: 'test-feedback',
    sharePlatforms: JSON.stringify(['email', 'x']),
    shareMenuSkin: 'fragments',
  };
  const nodes = Object.fromEntries(
    ['copy', 'share', 'status', 'feedback'].map((key) => [key, new Node()])
  );
  root.querySelector = (selector) => nodes[selector.replace('[data-link-', '').replace(']', '')];
  document.getElementById = (id) => (id === 'test-feedback' ? nodes.feedback : null);
  document.querySelectorAll = () => [root];
  document.createElement = () => new Node();
  const copied = [],
    shared = [],
    menus = [];
  function init() {
    return initLinkActions({
      createMenu: () => ({
        open: (...args) => {
          menus.push(args);
        },
        close() {},
        dispose() {},
      }),
    });
  }
  const navigator = { clipboard: { writeText: async (value) => copied.push(value) } };
  return { window, document, navigator, root, nodes, labels, copied, shared, menus, init };
}

async function verifySharing({ init, nodes, menus, copied, navigator, shared }) {
  init();
  assert.equal(nodes.copy.hidden, false);
  assert.equal(nodes.share.hidden, false);
  nodes.share.dispatchEvent(new Event('click'));
  await tick();
  assert.equal(copied.length, 0, 'unsupported sharing opens choices instead of copying');
  assert.equal(menus.length, 1);
  assert.equal(menus[0][0], nodes.share);
  assert.deepEqual(menus[0][3], ['email', 'x']);
  assert.equal(typeof menus[0][4], 'function');
  assert.deepEqual(menus[0][1], {
    title: 'Fragment title',
    url: 'https://example.org/zh/fragments/#Stable01',
  });
  nodes.copy.dispatchEvent(new Event('click'));
  await tick();
  assert.deepEqual(copied, ['https://example.org/zh/fragments/#Stable01']);
  assert.equal(nodes.copy.dataset.copied, '');
  navigator.share = async (data) => shared.push(data);
  navigator.canShare = () => true;
  init();
  assert.equal(nodes.share.hidden, false);
  nodes.share.dispatchEvent(new Event('click'));
  await tick();
  assert.deepEqual(shared, [{ title: 'Fragment title', url: copied[0] }]);
  navigator.share = async () => {
    throw Object.assign(new Error(), { name: 'AbortError' });
  };
  nodes.share.dispatchEvent(new Event('click'));
  await tick();
  assert.equal(nodes.status.textContent, '');
  assert.equal(nodes.feedback.hidden, true);
  assert.equal(copied.length, 1, 'cancelling native sharing does not copy');
}
