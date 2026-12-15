import { randomIndex } from '../packages/theme/src/utils/random/index.js';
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
const atlasSource = fs.readFileSync(
  new globalThis.URL(
    '../packages/theme/src/scripts/effects/numeric-glyph-atlas.js',
    import.meta.url
  ),
  'utf8'
);
function fixture(source, { atlas = false } = {}) {
  let seed = 123,
    now = 0,
    frame,
    finished = 0,
    fontWrites = 0,
    stateWrites = 0,
    atlasPaints = 0,
    directPaints = 0;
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
      directPaints++;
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
  if (atlas)
    ctx.drawImage = (source, sx, sy, sw, sh, dx, dy, dw, dh) => {
      const glyph = source.glyphs[Math.round(sy / sh) * 10 + Math.round(sx / sw)];
      paints.push([
        glyph[0],
        dx + dw / 2,
        dy + (dh - 13) / 2,
        '13px monospace',
        glyph[1],
        ctx.globalAlpha,
        'center',
        'top',
      ]);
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
      if (!atlas || this === nodes[0]) return ctx;
      this.glyphs = [];
      const owner = this;
      return {
        scale() {},
        fillText(text) {
          atlasPaints++;
          owner.glyphs.push([text, this.fillStyle]);
        },
      };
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
    fastUnit: math.random,
    randomIndex,
    AbortController: globalThis.AbortController,
    matchMedia: () => reduced,
    getComputedStyle: () => ({ position: 'static' }),
    performance: { now: () => now },
    clearTimeout: (id) => timers.delete(id),
  });
  vm.runInContext(
    atlasSource.replace('export function', 'function') +
      '\n' +
      source
        .replace(/^import .*;\n/gm, '')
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
    get atlasPaints() {
      return atlasPaints;
    },
    get directPaints() {
      return directPaints;
    },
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

test('atlas keeps seeded digit/color/alpha/position sequence while rasterizing only twenty glyphs', () => {
  const baseline = fixture(before);
  const current = fixture(after, { atlas: true });
  assert.equal(current.atlasPaints, 20);
  for (const now of [40, 80, 400, 600, 640, 680, 900, 1000]) {
    baseline.frame(now);
    current.frame(now);
  }
  assert.equal(current.directPaints, 0, 'frames use blits rather than text drawing');
  assert.equal(current.atlasPaints, 20, 'no per-frame glyph rebuild');
  assert.equal(current.paints.length, baseline.paints.length);
  current.paints.forEach((paint, index) =>
    paint.forEach((value, field) => {
      const expected = baseline.paints[index][field];
      if (typeof value === 'number') assert(Math.abs(value - expected) < 1e-9);
      else assert.equal(value, expected);
    })
  );
  assert.equal(current.finished, 1);
  assert.equal(current.subscribed, false);
  assert.ok(
    current.nodes.filter((node) => node.glyphs).every((node) => !node.width && !node.height)
  );
});

test('atlas buffers and frame subscription are released on cancellation without late draws', () => {
  const f = fixture(after, { atlas: true });
  f.frame(40);
  const paints = f.paints.length;
  f.control.dispose();
  f.frame(80);
  assert.equal(f.paints.length, paints);
  assert.equal(f.finished, 0, 'cancellation does not report a completed decode');
  assert.equal(f.subscribed, false);
  assert.equal(f.timers.size, 0);
  assert.equal(f.nodes[0].width, 0);
  assert.ok(f.nodes.filter((node) => node.glyphs).every((node) => !node.width && !node.height));
});
