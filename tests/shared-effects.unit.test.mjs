import test from 'node:test';
import assert from 'node:assert/strict';
import { installFrameQueue } from './fixtures/scheduled-ui.mjs';
import { createFrameTask } from '../packages/theme/src/scripts/effects/frame-task.js';
import { bindCssMeasurements } from '../packages/theme/src/scripts/effects/css-measurements.js';
import { mountTagShortcut } from '../packages/theme/src/scripts/tag-shortcut.js';
import { initSharedDecorations } from '../packages/theme/src/scripts/shared-decorations.js';
import { initHomeBorderSignal } from '../packages/theme/src/scripts/home-border-signal.js';

class Node extends globalThis.EventTarget {
  attrs = new Map();
  classList = new Set();
  hovered = false;
  writes = 0;
  values = new Map();
  priorities = new Map();
  style = {
    getPropertyValue: (key) => this.values.get(key) || '',
    getPropertyPriority: (key) => this.priorities.get(key) || '',
    setProperty: (key, value, priority = '') => {
      this.writes++;
      this.values.set(key, value);
      this.priorities.set(key, priority);
    },
    removeProperty: (key) => {
      this.values.delete(key);
      this.priorities.delete(key);
    },
  };
  constructor() {
    super();
    this.classList.add = (...names) =>
      names.forEach((name) => globalThis.Set.prototype.add.call(this.classList, name));
    this.classList.remove = (...names) => names.forEach((name) => this.classList.delete(name));
  }
  hasAttribute(key) {
    return this.attrs.has(key);
  }
  getAttribute(key) {
    return this.attrs.get(key) ?? null;
  }
  setAttribute(key, value) {
    this.attrs.set(key, value);
  }
  removeAttribute(key) {
    this.attrs.delete(key);
  }
  matches() {
    return this.hovered;
  }
}
function fixture(t) {
  const names = ['window', 'document', 'IntersectionObserver', 'ResizeObserver'];
  const saved = names.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  const cleanup = [];
  t.after(() => {
    cleanup.forEach((fn) => fn());
    for (const [name, descriptor] of saved) {
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        delete globalThis[name];
      }
    }
  });
  const viewport = new Node(),
    page = new Node(),
    motion = new Node();
  const { frames, flushFrames } = installFrameQueue(viewport);
  const intervals = new Map(),
    intersections = [],
    resizes = [];
  let serial = 0;
  viewport.matchMedia = () => motion;
  viewport.setInterval = (callback, delay) => {
    intervals.set(++serial, { callback, delay });
    return serial;
  };
  viewport.clearInterval = (id) => intervals.delete(id);
  motion.matches = false;
  page.hidden = false;
  function observer(collection) {
    return class {
      constructor(callback) {
        this.callback = callback;
        collection.push(this);
      }
      observe() {}
      disconnect() {
        this.disconnected = true;
      }
    };
  }
  Object.assign(globalThis, {
    window: viewport,
    document: page,
    IntersectionObserver: observer(intersections),
    ResizeObserver: observer(resizes),
  });
  return {
    viewport,
    page,
    motion,
    frames,
    flushFrames,
    intervals,
    intersections,
    resizes,
    cleanup,
  };
}
function emit(target, name, values = {}) {
  return target.dispatchEvent(Object.assign(new globalThis.Event(name), values));
}

test('frame task coalesces requests and rejects a stale callback after disposal', (t) => {
  const f = fixture(t);
  let calls = 0;
  const task = createFrameTask(() => calls++);
  f.cleanup.push(() => task.dispose());
  task.schedule();
  task.schedule();
  assert.equal(f.frames.size, 1);
  f.flushFrames();
  assert.equal(calls, 1);
  task.schedule();
  const stale = [...f.frames.values()][0];
  task.dispose();
  stale();
  task.schedule();
  assert.equal(f.frames.size, 0);
  assert.equal(calls, 1);
});

test('measurement binding reads shared sources once per frame, skips equal writes and restores authored values', (t) => {
  const f = fixture(t),
    first = new Node(),
    second = new Node();
  let height = 56,
    reads = 0;
  const source = {
    getBoundingClientRect() {
      reads++;
      return { height };
    },
  };
  first.style.setProperty('--nav', '20px', 'important');
  const dispose = bindCssMeasurements(
    [first, second].map((target) => ({ source, target, property: '--nav' }))
  );
  f.cleanup.push(dispose);
  assert.equal(reads, 1);
  const writes = first.writes + second.writes;
  f.resizes[0].callback();
  f.resizes[0].callback();
  emit(f.viewport, 'resize');
  assert.equal(f.frames.size, 1);
  f.flushFrames();
  assert.equal(reads, 2);
  assert.equal(first.writes + second.writes, writes);
  height = 112;
  f.resizes[0].callback();
  f.flushFrames();
  assert.equal(first.values.get('--nav'), '112px');
  assert.equal(second.values.get('--nav'), '112px');
  f.resizes[0].callback();
  dispose();
  assert.equal(f.frames.size, 0);
  assert.ok(f.resizes[0].disconnected);
  assert.equal(first.values.get('--nav'), '20px');
  assert.equal(first.priorities.get('--nav'), 'important');
  assert.equal(second.values.has('--nav'), false);
});

test('static tag accent survives cached pages without timers and restores authored state on disposal', (t) => {
  const f = fixture(t),
    link = new Node();
  link.classList.add('neon-v4', 'tag');
  const dispose = mountTagShortcut(link);
  f.cleanup.push(dispose);
  assert.equal(mountTagShortcut(link), dispose);
  const colors = [...link.classList];
  assert.equal(colors.filter((name) => /^neon-v\d+$/.test(name)).length, 1);
  assert.equal(f.intervals.size + f.frames.size + f.intersections.length, 0);
  emit(link, 'pointerenter');
  emit(link, 'pointerleave');
  emit(f.viewport, 'pagehide', { persisted: true });
  emit(f.viewport, 'pageshow');
  emit(f.page, 'visibilitychange');
  assert.deepEqual([...link.classList], colors);
  assert.equal(mountTagShortcut(link), dispose);
  assert.equal(f.intervals.size + f.frames.size + f.intersections.length, 0);
  dispose();
  dispose();
  assert.deepEqual([...link.classList].sort(), ['neon-v4', 'tag']);
  assert.equal(link.hasAttribute('data-color-ready'), false);
  link.setAttribute('data-color-ready', 'authored');
  const next = mountTagShortcut(link);
  f.cleanup.push(next);
  assert.notEqual(next, dispose);
  emit(f.page, 'astro:before-swap');
  assert.deepEqual([...link.classList].sort(), ['neon-v4', 'tag']);
  assert.equal(link.getAttribute('data-color-ready'), 'authored');
  const final = mountTagShortcut(link);
  f.cleanup.push(final);
  emit(f.viewport, 'pagehide', { persisted: false });
  assert.deepEqual([...link.classList].sort(), ['neon-v4', 'tag']);
});

test('shared decorations pause only CSS clocks and keep cached-page bindings alive', (t) => {
  const f = fixture(t),
    cursor = new Node(),
    led = new Node();
  f.page.querySelectorAll = () => [cursor, led];
  const dispose = initSharedDecorations();
  f.cleanup.push(dispose);
  f.intersections[0].callback([{ target: cursor, isIntersecting: false }]);
  assert.ok(cursor.hasAttribute('data-motion-paused'));
  assert.ok(!led.hasAttribute('data-motion-paused'));
  emit(f.viewport, 'pagehide', { persisted: true });
  assert.ok(led.hasAttribute('data-motion-paused'));
  emit(f.viewport, 'pageshow');
  assert.ok(!led.hasAttribute('data-motion-paused'));
  assert.equal(f.intervals.size + f.frames.size, 0);
  emit(f.page, 'astro:before-swap');
  assert.ok(f.intersections[0].disconnected);
});

test('home border delegates page lifecycle exclusively to its owner', (t) => {
  const f = fixture(t),
    main = new Node();
  f.page.querySelector = () => main;
  let subscriptions = 0;
  for (const target of [f.viewport, f.page, f.motion]) {
    const add = target.addEventListener.bind(target);
    target.addEventListener = (...args) => {
      subscriptions++;
      return add(...args);
    };
  }
  const border = initHomeBorderSignal();
  f.cleanup.push(() => border.dispose());
  assert.equal(subscriptions, 0);
  emit(f.viewport, 'pagehide');
  assert.ok(!main.hasAttribute('data-motion-paused'));
  border.pause();
  assert.ok(main.hasAttribute('data-motion-paused'));
  border.resume();
  assert.ok(!main.hasAttribute('data-motion-paused'));
  f.intersections[0].callback([{ target: main, isIntersecting: false }]);
  border.resume();
  assert.ok(main.hasAttribute('data-motion-paused'));
});
