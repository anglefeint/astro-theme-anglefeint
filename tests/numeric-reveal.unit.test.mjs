import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const before = fs.readFileSync(
  new globalThis.URL('./fixtures/numeric-reveal/baseline.js', import.meta.url),
  'utf8'
);
const after = fs.readFileSync(
  new globalThis.URL('../packages/theme/src/scripts/effects/numeric-reveal.js', import.meta.url),
  'utf8'
);
function fixture(source) {
  let seed = 123,
    now = 0,
    frame,
    finished = 0,
    fontWrites = 0,
    stateWrites = 0;
  const paints = [],
    nodes = [],
    timers = new Map();
  const ctx = {
    scale() {},
    clearRect() {},
    save() {},
    restore() {},
    set font(value) {
      fontWrites++;
      this.fontValue = value;
    },
    fillText(text, x, y) {
      paints.push([
        text,
        x,
        y,
        this.fontValue,
        this.fillStyle,
        this.globalAlpha,
        this.textAlign,
        this.textBaseline,
      ]);
    },
  };
  class Node extends globalThis.EventTarget {
    style = {};
    classList = { add() {}, remove() {} };
    childNodes = [{}];
    textContent = 'Decoded result';
    dataset = new Proxy(
      {},
      {
        set(object, key, value) {
          if (key === 'decoderState') stateWrites++;
          object[key] = value;
          return true;
        },
      }
    );
    width = 0;
    height = 0;
    append() {}
    setAttribute() {}
    replaceWith() {}
    replaceChildren() {}
    remove() {}
    getContext() {
      return ctx;
    }
    getBoundingClientRect() {
      return { width: 70, height: 40 };
    }
  }
  const window = new Node(),
    document = new Node(),
    reduced = new Node();
  reduced.matches = false;
  window.devicePixelRatio = 1.5;
  window.setTimeout = (fn) => {
    timers.set(1, fn);
    return 1;
  };
  document.hidden = false;
  document.createElement = () => {
    const node = new Node();
    nodes.push(node);
    return node;
  };
  const math = Object.create(Math);
  math.random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const context = vm.createContext({
    window,
    document,
    Math: math,
    AbortController: globalThis.AbortController,
    matchMedia: () => reduced,
    getComputedStyle: () => ({ position: 'static' }),
    performance: { now: () => now },
    clearTimeout: (id) => timers.delete(id),
  });
  vm.runInContext(
    source
      .replace(/^import .*;\n/m, '')
      .replace('export function createNumericReveal', 'function createNumericReveal') +
      '\nglobalThis.create = createNumericReveal;',
    context
  );
  const heading = new Node();
  const control = context.create({
    target: heading,
    durationMs: 1000,
    fadeMs: 400,
    clock: {
      enabled: true,
      subscribeFrame(fn) {
        frame = fn;
        return () => {
          frame = undefined;
        };
      },
    },
    color: '#abc',
    highlight: '#def',
  });
  control.play(() => finished++);
  return {
    paints,
    nodes,
    timers,
    heading,
    control,
    document,
    reduced,
    frame(time) {
      now = time;
      frame?.(time);
    },
    get fontWrites() {
      return fontWrites;
    },
    get stateWrites() {
      return stateWrites;
    },
    get finished() {
      return finished;
    },
    get subscribed() {
      return !!frame;
    },
  };
}

test('numeric reveal preserves seeded paints, colors, alpha, timing and teardown with fixed state initialized once', () => {
  const baseline = fixture(before),
    current = fixture(after);
  for (const now of [40, 80, 400, 600, 640, 680, 900, 1000]) {
    baseline.frame(now);
    current.frame(now);
  }
  assert.deepEqual(current.paints, baseline.paints);
  assert.equal(current.fontWrites, 1);
  assert.ok(baseline.fontWrites > current.fontWrites);
  assert.ok(current.stateWrites < baseline.stateWrites);
  assert.equal(current.finished, 1);
  assert.equal(current.subscribed, false);
  assert.equal(current.timers.size, 0);
  assert.equal(current.nodes[0].width * current.nodes[0].height, 0);
});

test('numeric reveal cancels its subscription and canvas on document hide without a late repaint', () => {
  const f = fixture(after);
  f.document.hidden = true;
  f.document.dispatchEvent(new globalThis.Event('visibilitychange'));
  const paints = f.paints.length;
  f.frame(500);
  assert.equal(f.paints.length, paints);
  assert.equal(f.finished, 1);
  assert.equal(f.subscribed, false);
  assert.equal(f.timers.size, 0);
  f.control.dispose();
  assert.equal(f.finished, 1);
});
