import {
  prepareEdge,
  paintEdges,
} from '../packages/theme/src/effects/ai-background/network-paint.js';
import { createLcg } from '../packages/theme/src/utils/random/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import vm from 'node:vm';
import { createEffectScope } from '../packages/theme/src/scripts/effects/lifecycle.js';
import { AI_NETWORK_PALETTE as palette } from '../packages/theme/src/effects/ai-background/ai-network-palette.js';

async function fixture(t, { reduced = false, observeResize = true } = {}) {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const frames = new Map();
  let next = 0,
    graphDistances = 0,
    disconnected = 0,
    observedResize;
  const { canvas, Canvas, counts } = createCanvas();
  const viewport = Object.assign(new globalThis.EventTarget(), {
    devicePixelRatio: 1,
    requestAnimationFrame(fn) {
      const id = ++next;
      frames.set(id, fn);
      return id;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
  });
  const document = Object.assign(new globalThis.EventTarget(), { hidden: false });
  globalThis.window = viewport;
  const observer = {
    resize: (fn) => {
      observedResize = fn;
    },
    disconnect: () => disconnected++,
  };
  const mount = await loadNetwork(
    { Canvas, canvas, viewport, document },
    observer,
    () => graphDistances++
  );
  const dispose = mount(canvas, { reducedMotion: reduced, observeResize });
  t.after(() => {
    dispose();
    if (saved) {
      Object.defineProperty(globalThis, 'window', saved);
    } else {
      delete globalThis.window;
    }
  });
  return {
    canvas,
    viewport,
    document,
    frames,
    dispose,
    resize: () => viewport.dispatchEvent(new globalThis.Event('resize')),
    observe: () => observedResize?.(),
    hidden(value) {
      document.hidden = value;
      document.dispatchEvent(new globalThis.Event('visibilitychange'));
    },
    step(time) {
      const [id, fn] = frames.entries().next().value;
      frames.delete(id);
      fn(time);
    },
    stats: () => ({ ...counts, graphDistances, disconnected }),
  };
}

test('window and container notifications reuse unchanged graph and backing buffers', async (t) => {
  const f = await fixture(t);
  const before = f.stats();
  assert.ok(before.graphDistances > 0);
  for (let i = 0; i < 5; i++) {
    f.resize();
    f.observe();
  }
  assert.deepEqual(f.stats(), before);
  assert.equal(f.frames.size, 1);
  f.step(1034);
  assert.equal(f.stats().clears, before.clears + 1);
  assert.equal(f.stats().graphDistances, before.graphDistances);
});

test('DPR updates backing resolution without rebuilding geometry; real size updates rebuild once', async (t) => {
  const f = await fixture(t);
  const before = f.stats();
  f.viewport.devicePixelRatio = 2;
  f.resize();
  assert.equal(f.canvas.width, 1280);
  assert.equal(f.canvas.height, 720);
  assert.equal(f.stats().graphDistances, before.graphDistances);
  const capped = f.stats();
  f.viewport.devicePixelRatio = 3;
  f.resize();
  f.observe();
  assert.deepEqual(f.stats(), capped);
  f.canvas.clientWidth = 700;
  f.resize();
  assert.equal(f.canvas.width, 1400);
  assert.ok(f.stats().graphDistances > capped.graphDistances);
  const resized = f.stats();
  f.observe();
  assert.deepEqual(f.stats(), resized);
  f.canvas.clientWidth = 0;
  f.canvas.clientHeight = 0;
  f.resize();
  assert.deepEqual(f.stats(), resized, 'zero-size measurements retain the current buffers');
});

test('reduced motion redraws after a real resize but schedules no animation loop', async (t) => {
  const f = await fixture(t, { reduced: true });
  const before = f.stats();
  f.resize();
  assert.deepEqual(f.stats(), before);
  f.canvas.clientHeight = 400;
  f.resize();
  assert.equal(f.stats().clears, before.clears + 1);
  assert.equal(f.frames.size, 0);
});

test('article window-only mode preserves hidden-tab pause and disposal cleanup', async (t) => {
  const f = await fixture(t, { observeResize: false });
  f.hidden(true);
  assert.equal(f.frames.size, 0);
  f.hidden(false);
  assert.equal(f.frames.size, 1);
  f.dispose();
  assert.equal(f.frames.size, 0);
  assert.equal(f.canvas.width, 0);
  assert.equal(f.canvas.height, 0);
  const before = f.stats();
  f.resize();
  f.hidden(false);
  assert.deepEqual(f.stats(), before);
  assert.equal(f.frames.size, 0);
});

test('container observation disconnects on teardown', async (t) => {
  const f = await fixture(t);
  f.dispose();
  assert.equal(f.stats().disconnected, 1);
});

test('a static edge reuses its path while its pulse continues', () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'Path2D');
  let builds = 0;
  class Path {
    moveTo(x, y) {
      this.start = [x, y];
    }
    lineTo(x, y) {
      this.end = [x, y];
      builds++;
    }
  }
  try {
    globalThis.Path2D = Path;
    const edge = prepareEdge({ x: 1, y: 2 }, { x: 3, y: 4 }, 0.25);
    const strokes = [];
    const ctx = {
      stroke(path) {
        strokes.push([path, this.strokeStyle]);
      },
    };
    paintEdges(ctx, [edge], 0, false);
    paintEdges(ctx, [edge], 1, false);
    assert.equal(builds, 1);
    assert.deepEqual(edge.path.start, [1, 2]);
    assert.deepEqual(edge.path.end, [3, 4]);
    assert.equal(strokes[0][0], strokes[1][0]);
    assert.notEqual(strokes[0][1], strokes[1][1]);
  } finally {
    if (saved) {
      Object.defineProperty(globalThis, 'Path2D', saved);
    } else {
      delete globalThis.Path2D;
    }
  }
});

function createCanvas() {
  const counts = { writes: 0, transforms: 0, clears: 0 };
  const ctx = {
    setTransform() {
      counts.transforms++;
    },
    clearRect() {
      counts.clears++;
    },
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    arc() {},
    fill() {},
  };
  class Canvas {
    clientWidth = 640;
    clientHeight = 360;
    _width = 300;
    _height = 150;
    get width() {
      return this._width;
    }
    set width(value) {
      this._width = value;
      counts.writes++;
    }
    get height() {
      return this._height;
    }
    set height(value) {
      this._height = value;
      counts.writes++;
    }
    getContext() {
      return ctx;
    }
    getBoundingClientRect() {
      assert.fail('animated visual bounds must not drive layout sizing');
    }
  }
  const canvas = new Canvas();
  return { canvas, Canvas, counts };
}

async function loadNetwork({ Canvas, canvas, viewport, document }, observer, countDistance) {
  const math = Object.create(Math);
  math.sqrt = (value) => {
    countDistance();
    return Math.sqrt(value);
  };
  const source = await readFile(
    new URL('../packages/theme/src/effects/ai-background/ai-network.js', import.meta.url),
    'utf8'
  );
  const mount = vm.runInNewContext(
    source.replace(/^import .*;\r?\n/gm, '').replace('export function', 'function') +
      '\nmountAiNetwork;',
    {
      createEffectScope,
      palette,
      HTMLCanvasElement: Canvas,
      window: viewport,
      document,
      Math: math,
      createLcg,
      prepareEdge,
      paintEdges,
      performance: { now: () => 1000 },
      ResizeObserver: class {
        constructor(fn) {
          observer.resize(fn);
        }
        observe(target) {
          assert.equal(target, canvas);
        }
        disconnect() {
          observer.disconnect();
        }
      },
    }
  );
  return mount;
}

test('a late resize callback cannot rebuild a disposed network', async (t) => {
  const f = await fixture(t, { reduced: true });
  f.dispose();
  const before = f.stats();
  f.canvas.clientWidth = 800;
  f.observe();
  assert.equal(f.canvas.width, 0);
  assert.deepEqual(f.stats(), before);
});
