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
    if (key === 'data-copied') delete this.dataset.copied;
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
const tick = () => new Promise((resolve) => setImmediate(resolve));

test('shared link actions preserve fragment permalinks, capability gating, cancel, failure and cleanup', async () => {
  const names = ['window', 'document', 'navigator'];
  const previous = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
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
    copied: 'Copied',
    failed: 'Manual copy',
    shareFailed: 'Share failed',
  };
  root.dataset = {
    href: '/zh/fragments/#Stable01',
    title: 'Fragment title',
    labels: JSON.stringify(labels),
    feedbackId: 'test-feedback',
  };
  const nodes = Object.fromEntries(
    ['copy', 'share', 'status', 'feedback'].map((key) => [key, new Node()])
  );
  root.querySelector = (selector) => nodes[selector.replace('[data-link-', '').replace(']', '')];
  document.getElementById = (id) => (id === 'test-feedback' ? nodes.feedback : null);
  document.querySelectorAll = () => [root];
  document.createElement = () => new Node();
  const copied = [],
    shared = [];
  const navigator = { clipboard: { writeText: async (value) => copied.push(value) } };
  for (const [name, value] of Object.entries({ window, document, navigator }))
    Object.defineProperty(globalThis, name, { configurable: true, value });
  try {
    initLinkActions();
    assert.equal(nodes.copy.hidden, false);
    assert.equal(nodes.share.hidden, true);
    nodes.copy.dispatchEvent(new Event('click'));
    await tick();
    assert.deepEqual(copied, ['https://example.org/zh/fragments/#Stable01']);
    assert.equal(nodes.copy.dataset.copied, '');
    navigator.share = async (data) => shared.push(data);
    navigator.canShare = () => true;
    initLinkActions();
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
    initLinkActions();
    assert.equal(nodes.share.hidden, true);
    navigator.canShare = () => {
      throw new Error('Policy');
    };
    initLinkActions();
    assert.equal(nodes.share.hidden, true);
    document.dispatchEvent(new Event('astro:before-swap'));
    assert.equal(nodes.copy.hidden, true);
    initLinkActions();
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
  const toast = {
    style: {
      setProperty: (key, value) => toastValues.set(key, value),
      removeProperty: (key) => toastValues.delete(key),
    },
  };
  const header = { getBoundingClientRect: () => ({ height }) };
  const main = {
    style: {
      setProperty: (key, value) => values.set(key, value),
      removeProperty: (key) => values.delete(key),
    },
  };
  Object.assign(globalThis, {
    window: new EventTarget(),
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
    assert.equal(values.get('--article-nav-height'), '112px');
    assert.equal(toastValues.get('--article-nav-height'), '112px');
    height = 128;
    const cachedObserver = observer;
    window.dispatchEvent(new Event('pageshow'));
    assert.equal(values.get('--article-nav-height'), '128px');
    assert.equal(toastValues.get('--article-nav-height'), '128px');
    assert.equal(observer, cachedObserver);
    dispose();
    height = 144;
    window.dispatchEvent(new Event('pageshow'));
    assert.equal(observer.disconnected, true);
    assert.equal(values.size, 0);
    assert.equal(toastValues.size, 0);
  } finally {
    names.forEach((name, i) =>
      previous[i] ? Object.defineProperty(globalThis, name, previous[i]) : delete globalThis[name]
    );
  }
});
