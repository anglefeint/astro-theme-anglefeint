import { installFrameQueue } from './fixtures/scheduled-ui.mjs';
/* global EventTarget, Event */
import test from 'node:test';
import assert from 'node:assert/strict';
import { initCyberChrome } from '../packages/theme/src/scripts/cyber-chrome.js';

test('archive chrome follows wrapped navigation and controls, restores and ignores non-Cyber shells', () => {
  const names = ['window', 'document', 'ResizeObserver'];
  const previous = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
  const window = new EventTarget(),
    document = new EventTarget();
  const { flushFrames } = installFrameQueue(window);
  const values = new Map();
  document.body = {
    style: {
      getPropertyValue: (key) => values.get(key) || '',
      getPropertyPriority: () => '',
      setProperty: (key, value) => values.set(key, value),
      removeProperty: (key) => values.delete(key),
    },
  };
  let headerHeight = 56,
    controlsHeight = 0,
    hasControls = true;
  const header = { getBoundingClientRect: () => ({ height: headerHeight }) };
  const controls = { getBoundingClientRect: () => ({ height: controlsHeight }) };
  const main = {
    querySelector: () => (hasControls ? controls : null),
  };
  document.querySelector = (selector) => (selector === 'main.cyber-content' ? main : header);
  const observers = [];
  class Observer {
    constructor(callback) {
      this.callback = callback;
      this.targets = [];
      observers.push(this);
    }
    observe(node) {
      this.targets.push(node);
    }
    disconnect() {
      this.disconnected = true;
    }
  }
  Object.assign(globalThis, { window, document, ResizeObserver: Observer });
  try {
    initCyberChrome();
    assert.deepEqual(observers[0].targets, [header, controls]);
    assert.equal(values.get('--cyber-nav-height'), '56px');
    headerHeight = 112;
    controlsHeight = 44;
    observers[0].callback();
    flushFrames();
    assert.equal(values.get('--cyber-nav-height'), '112px');
    assert.equal(values.get('--blog-controls-height'), '44px');
    controlsHeight = 96;
    observers[0].callback();
    flushFrames();
    assert.equal(values.get('--blog-controls-height'), '96px');
    assert.equal(values.get('--cyber-nav-height'), '112px');
    window.dispatchEvent(new Event('pagehide'));
    assert.equal(observers[0].disconnected, true);
    assert.equal(values.size, 0);
    initCyberChrome();
    assert.equal(values.get('--cyber-nav-height'), '112px');
    headerHeight = 120;
    window.dispatchEvent(new Event('pageshow'));
    flushFrames();
    assert.equal(values.get('--cyber-nav-height'), '120px');
    document.dispatchEvent(new Event('astro:before-swap'));
    assert.equal(values.size, 0);
    hasControls = false;
    initCyberChrome();
    assert.deepEqual(observers[2].targets, [header]);
    assert.equal(values.has('--blog-controls-height'), false);
    document.querySelector = () => null;
    initCyberChrome();
    assert.equal(observers.length, 3);
    assert.equal(values.size, 0);
  } finally {
    window.dispatchEvent(new Event('pagehide'));
    names.forEach((name, i) =>
      previous[i] ? Object.defineProperty(globalThis, name, previous[i]) : delete globalThis[name]
    );
  }
});
