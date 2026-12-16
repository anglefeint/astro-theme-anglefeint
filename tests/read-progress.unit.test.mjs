import test from 'node:test';
import assert from 'node:assert/strict';
import { initReadProgress } from '../packages/theme/src/scripts/blogpost/read-progress.js';

function fixture(t) {
  const saved = ['window', 'document', 'ResizeObserver'].map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  const frames = new Map(),
    timers = new Map(),
    progressWrites = [],
    messages = [];
  let heightReads = 0,
    scrollHeight = 2000,
    disconnected = 0;
  const viewport = createViewport(frames, timers);
  const root = {
    scrollTop: 0,
    get scrollHeight() {
      heightReads++;
      return scrollHeight;
    },
  };
  const toast = {
    dataset: {},
    style: { setProperty() {} },
    classList: { add() {}, remove() {} },
    set textContent(value) {
      messages.push(value);
    },
  };
  const document = {
    documentElement: root,
    querySelector: (selector) =>
      ({
        '.ai-read-progress': { style: { setProperty: (...args) => progressWrites.push(args) } },
        '.ai-stage-toast': toast,
        '.ai-article > .prose': { getBoundingClientRect: () => ({ right: 800 }) },
      })[selector],
  };
  globalThis.window = viewport;
  globalThis.document = document;
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {
      disconnected++;
    }
  };
  const dispose = initReadProgress();
  t.after(() => {
    dispose();
    for (const [key, descriptor] of saved) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        delete globalThis[key];
      }
    }
  });
  return {
    viewport,
    frames,
    timers,
    progressWrites,
    messages,
    dispose,
    reads: () => heightReads,
    disconnected: () => disconnected,
    setHeight(value) {
      scrollHeight = value;
    },
    scroll(y) {
      viewport.scrollY = y;
      viewport.dispatchEvent(new globalThis.Event('scroll'));
    },
    flush() {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn());
    },
  };
}

test('scroll bursts read the latest position and page height once per scheduled frame', (t) => {
  const f = fixture(t);
  assert.deepEqual(f.progressWrites, [['--read-progress', '0']]);
  f.scroll(10);
  f.scroll(20);
  f.scroll(50);
  assert.equal(f.frames.size, 1);
  assert.equal(f.reads(), 1, 'events themselves must not read page height');
  f.flush();
  assert.equal(f.reads(), 2);
  assert.deepEqual(f.progressWrites.at(-1), ['--read-progress', '0.05']);
  f.scroll(50);
  f.flush();
  assert.equal(f.progressWrites.length, 2, 'unchanged progress skips the style write');
});

test('coalesced threshold jumps retain each one-time stage notification', (t) => {
  const f = fixture(t);
  f.scroll(900);
  f.flush();
  assert.deepEqual(f.messages, [
    'context parsed 10%',
    'context parsed 30%',
    'inference stable 60%',
    'output finalized',
  ]);
  assert.equal(f.timers.size, 1);
  f.scroll(100);
  f.flush();
  f.scroll(950);
  f.flush();
  assert.equal(f.messages.length, 4);
});

test('resize recalculates progress from the current viewport and document dimensions', (t) => {
  const f = fixture(t);
  f.scroll(500);
  f.flush();
  f.setHeight(3000);
  f.viewport.dispatchEvent(new globalThis.Event('resize'));
  f.flush();
  assert.deepEqual(f.progressWrites.at(-1), ['--read-progress', '0.25']);
});

test('disposal cancels pending progress, toast timers and size observation', (t) => {
  const f = fixture(t);
  f.scroll(200);
  f.flush();
  f.scroll(700);
  assert.equal(f.frames.size, 1);
  assert.equal(f.timers.size, 1);
  f.dispose();
  assert.equal(f.frames.size + f.timers.size, 0);
  assert.equal(f.disconnected(), 1);
  const reads = f.reads();
  f.scroll(800);
  f.flush();
  assert.equal(f.reads(), reads);
});

function createViewport(frames, timers) {
  let next = 0;
  return Object.assign(new globalThis.EventTarget(), {
    scrollY: 0,
    innerHeight: 1000,
    requestAnimationFrame(fn) {
      const id = ++next;
      frames.set(id, fn);
      return id;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
    setTimeout(fn) {
      const id = ++next;
      timers.set(id, fn);
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
  });
}
