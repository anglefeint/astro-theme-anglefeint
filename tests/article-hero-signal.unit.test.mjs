import test from 'node:test';
import assert from 'node:assert/strict';
import { initHeroSignal } from '../packages/theme/src/scripts/blogpost/hero/index.js';

function createImage(animations) {
  return Object.assign(new globalThis.EventTarget(), {
    naturalWidth: 640,
    dataset: {},
    src: '/cover.webp',
    animate() {
      const animation = {
        playState: 'running',
        play() {
          this.playState = 'running';
        },
        pause() {
          this.playState = 'paused';
        },
        cancel() {
          this.playState = 'idle';
        },
      };
      animations.push(animation);
      return animation;
    },
  });
}

for (const [mode, random, expected] of [
  ['A', 0, 2],
  ['C', 0.25, 32],
  ['D', 0.5, 2],
  ['A+D', 0.999, 4],
]) {
  test(`article ${mode} only runs in view, replays the same mode and releases animations`, async (t) => {
    const { pick, animations, change, state } = createHero(t, random);
    assert.equal(initHeroSignal(true), undefined);
    const { dispose, replay } = initHeroSignal(false);
    assert.equal(animations.length, 0);
    assert.equal(state.writes, 0);
    change(true);
    const count = animations.length;
    assert.equal(count, expected);
    assert.equal(Boolean(state.grid), mode === 'C');
    change(false);
    assert.ok(animations.every((a) => a.playState === 'paused'));
    change(true);
    assert.equal(animations.length, count);
    change(false);
    replay();
    replay();
    assert.equal(animations.length, count);
    change(true);
    assert.equal(animations.length, 2 * count);
    assert.equal(pick.mock.callCount(), 3);
    assert.equal(state.writes, 1);
    for (const animation of animations.slice(count)) {
      animation.onfinish();
    }
    assert.equal(state.grid, undefined);
    const playing = replay();
    assert.equal(animations.length, 3 * count);
    assert.equal(Boolean(state.grid), mode === 'C');
    let done = false;
    playing.then(() => {
      done = true;
    });
    for (const animation of animations.slice(-count, -1)) {
      animation.onfinish();
    }
    await Promise.resolve();
    assert.equal(done, false);
    animations.at(-1).onfinish();
    await playing;
    assert.equal(done, true);
    replay();
    dispose();
    assert.equal(state.grid, undefined);
    assert.ok(state.disconnected);
    assert.ok(animations.slice(-count).every((a) => a.playState === 'idle'));
    assert.equal(animations.length, 4 * count);
  });
}

function createHero(t, random) {
  const pick = t.mock.method(globalThis.crypto, 'getRandomValues', (values) => {
    values[0] = Math.floor(random * 0x100000000);
    return values;
  });
  const animations = [];
  const trigger = new globalThis.EventTarget();
  const image = createImage(animations);
  const state = { grid: undefined, disconnected: false, writes: 0 };
  const stack = {
    animate: image.animate,
    append(node) {
      state.grid = node;
    },
  };
  const shell = {
    querySelector(selector) {
      if (selector === '.hero-stack') {
        return stack;
      }
      return selector === '.hero-base-image' ? image : { animate: image.animate, style: {} };
    },
  };
  let change;

  const store = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: () => null, setItem: () => state.writes++ },
  });
  t.after(() => {
    if (store) {
      Object.defineProperty(globalThis, 'sessionStorage', store);
    } else {
      delete globalThis.sessionStorage;
    }
  });
  globalThis.window = {
    IntersectionObserver: class {
      constructor(fn) {
        change = (isIntersecting) => fn([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {
        state.disconnected = true;
      }
    },
  };
  globalThis.IntersectionObserver = globalThis.window.IntersectionObserver;
  globalThis.document = Object.assign(new globalThis.EventTarget(), {
    createElement() {
      return {
        animate: image.animate,
        setAttribute() {},
        append() {},
        remove() {
          state.grid = undefined;
        },
      };
    },
    querySelector(selector) {
      return selector === '.hero-shell' ? shell : trigger;
    },
  });
  t.after(() => {
    delete globalThis.IntersectionObserver;
    delete globalThis.window;
    delete globalThis.document;
  });
  return { pick, animations, state, change: (value) => change(value) };
}
