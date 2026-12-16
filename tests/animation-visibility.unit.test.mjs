import test from 'node:test';
import assert from 'node:assert/strict';
import { mountAnimationVisibility } from '../packages/theme/src/scripts/effects/animation-visibility.js';
import { initArticleDecorations } from '../packages/theme/src/scripts/blogpost/decorations.js';
import { initHomeBorderSignal } from '../packages/theme/src/scripts/home-border-signal.js';
import { initAboutDecorations } from '../packages/theme/src/scripts/about/decorations.js';

class Node extends globalThis.EventTarget {
  attributes = new Map();
  children = [];
  hidden = false;
  filled = false;
  classList = {
    add: () => {
      this.filled = true;
    },
  };
  getAttribute(key) {
    return this.attributes.get(key) ?? null;
  }
  hasAttribute(key) {
    return this.attributes.has(key);
  }
  setAttribute(key, value) {
    this.attributes.set(key, value);
  }
  removeAttribute(key) {
    this.attributes.delete(key);
  }
  replaceChildren(...children) {
    this.children = children;
  }
}
function fixture(t) {
  const cleanups = trackEnvironment(t);
  const document = new Node(),
    window = new Node(),
    motion = new Node();
  document.hidden = false;
  document.createElement = () => new Node();
  motion.matches = false;
  window.matchMedia = () => motion;
  const observers = [],
    mutations = [],
    timers = new Map();
  let now = 0,
    serial = 0;
  Object.assign(globalThis, {
    document,
    window,
    performance: { now: () => now },
    setTimeout(fn, delay) {
      timers.set(++serial, { fn, delay });
      return serial;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    IntersectionObserver: class {
      constructor(fn) {
        this.fn = fn;
        observers.push(this);
      }
      observe(target) {
        (this.targets ||= []).push(target);
      }
      disconnect() {
        this.disconnected = true;
      }
    },
    MutationObserver: class {
      constructor(fn) {
        this.fn = fn;
        mutations.push(this);
      }
      observe() {}
      disconnect() {
        this.disconnected = true;
      }
    },
  });
  return {
    document,
    window,
    motion,
    observers,
    mutations,
    timers,
    cleanups,
    advance(ms) {
      now += ms;
    },
    tick() {
      const [id, timer] = timers.entries().next().value;
      timers.delete(id);
      now += timer.delay;
      timer.fn();
    },
  };
}
function event(node, name) {
  return node.dispatchEvent(new globalThis.Event(name));
}

test('local CSS clocks pause offscreen, hidden, frozen and reduced; restore attributes on teardown', (t) => {
  const f = fixture(t),
    first = new Node(),
    second = new Node();
  second.setAttribute('data-motion-paused', 'original');
  const effect = mountAnimationVisibility([first, second]);
  f.cleanups.push(() => effect.dispose());
  f.observers[0].fn([{ target: first, isIntersecting: false }]);
  assert.ok(first.hasAttribute('data-motion-paused'));
  assert.ok(!second.hasAttribute('data-motion-paused'));
  f.document.hidden = true;
  event(f.document, 'visibilitychange');
  assert.ok(second.hasAttribute('data-motion-paused'));
  f.document.hidden = false;
  event(f.document, 'visibilitychange');
  assert.ok(first.hasAttribute('data-motion-paused'));
  assert.ok(!second.hasAttribute('data-motion-paused'));
  event(f.window, 'pagehide');
  assert.ok(second.hasAttribute('data-motion-paused'));
  event(f.window, 'pageshow');
  assert.ok(!second.hasAttribute('data-motion-paused'));
  f.motion.matches = true;
  event(f.motion, 'change');
  assert.ok(second.hasAttribute('data-motion-paused'));
  effect.dispose();
  assert.equal(second.getAttribute('data-motion-paused'), 'original');
  assert.ok(!first.hasAttribute('data-motion-paused'));
  assert.ok(f.observers[0].disconnected);
  f.observers[0].fn([{ target: first, isIntersecting: false }]);
  assert.ok(!first.hasAttribute('data-motion-paused'));
});

test('thinking fade completion stops child pulses without accepting bubbled pulse events', (t) => {
  const f = fixture(t),
    thinking = new Node();
  f.document.querySelectorAll = () => [thinking];
  f.document.querySelector = () => thinking;
  const dispose = initArticleDecorations();
  f.cleanups.push(dispose);
  function end(name) {
    return thinking.dispatchEvent(
      Object.assign(new globalThis.Event('animationend'), { animationName: name })
    );
  }
  end('ai-dot-pulse');
  assert.ok(!thinking.hasAttribute('data-thinking-done'));
  end('ai-thinking-fade');
  assert.ok(thinking.hasAttribute('data-thinking-done'));
  dispose();
  assert.ok(!thinking.hasAttribute('data-thinking-done'));
  end('ai-thinking-fade');
  assert.ok(!thinking.hasAttribute('data-thinking-done'));
});

test('home border shares visibility control without adding a canvas or raster resource', (t) => {
  const f = fixture(t),
    main = new Node();
  f.document.querySelector = () => main;
  f.document.createElement = () => assert.fail('border must not allocate another surface');
  const control = initHomeBorderSignal();
  f.cleanups.push(() => control.dispose());
  control.pause();
  assert.ok(main.hasAttribute('data-motion-paused'));
  control.resume();
  assert.ok(!main.hasAttribute('data-motion-paused'));
  f.observers[0].fn([{ target: main, isIntersecting: false }]);
  control.resume();
  assert.ok(main.hasAttribute('data-motion-paused'));
});

test('About observes only the remaining directory animation and cleans up pause state', (t) => {
  const f = fixture(t);
  const toc = new Node();
  f.document.querySelectorAll = (selector) => {
    assert.equal(selector, '.about-toc');
    return [toc];
  };
  const dispose = initAboutDecorations();
  f.cleanups.push(dispose);
  assert.deepEqual(f.observers[0].targets, [toc]);
  f.observers[0].fn([{ target: toc, isIntersecting: false }]);
  assert.ok(toc.hasAttribute('data-motion-paused'));
  f.document.hidden = true;
  event(f.document, 'visibilitychange');
  f.document.hidden = false;
  event(f.document, 'visibilitychange');
  assert.ok(toc.hasAttribute('data-motion-paused'));
  f.observers[0].fn([{ target: toc, isIntersecting: true }]);
  assert.ok(!toc.hasAttribute('data-motion-paused'));
  f.motion.matches = true;
  event(f.motion, 'change');
  assert.ok(toc.hasAttribute('data-motion-paused'));
  dispose();
  assert.ok(f.observers[0].disconnected);
  assert.ok(!toc.hasAttribute('data-motion-paused'));
});

function trackEnvironment(t) {
  const keys = [
    'window',
    'document',
    'IntersectionObserver',
    'MutationObserver',
    'setTimeout',
    'clearTimeout',
    'performance',
  ];
  const saved = keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  const cleanups = [];
  t.after(() => {
    cleanups.forEach((fn) => fn());
    for (const [key, descriptor] of saved) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        delete globalThis[key];
      }
    }
  });
  return cleanups;
}
