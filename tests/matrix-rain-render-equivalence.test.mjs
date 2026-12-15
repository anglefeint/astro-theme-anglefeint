import { advanceTrail, paintTail } from '../packages/theme/src/effects/matrix-rain/trail.js';
import { glyphPadding } from '../packages/theme/src/effects/matrix-rain/glyph-padding.js';
import { randomIndex } from '../packages/theme/src/utils/random/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { URL } from 'node:url';
import { createHeadGlyphCache } from '../packages/theme/src/effects/matrix-rain/head-glyph-cache.js';
import {
  createGlyphBounds,
  glyphIntersectsViewport,
} from '../packages/theme/src/effects/matrix-rain/glyph-bounds.js';
import {
  MATRIX_CHARACTERS,
  MATRIX_CODE_FONT,
} from '../packages/theme/src/effects/matrix-rain/glyphs.js';

const baseline = await readFile(
  new URL('./fixtures/matrix-rain/baseline.js', import.meta.url),
  'utf8'
);
const optimized = await readFile(
  new URL('../packages/theme/src/effects/matrix-rain/matrix-rain.js', import.meta.url),
  'utf8'
);

// Record effective state at each paint, rather than requiring redundant setters to match.
// This compares rendering commands, not browser rasterization or GPU performance.
function harness(
  source,
  { width, height, dpr, fine, sizing, fps, clip = false, withFonts = false }
) {
  const stats = { random: 0, exp: 0, round: 0, font: 0, shadowColor: 0, shadowBlur: 0, glyphs: 0 };
  let seed = 0xabc123,
    clock = 0,
    nextFrame = 0,
    paints = [],
    pointerEvents = 0,
    wakes = 0;
  const frames = new Map();
  const idleTasks = new Map(),
    atlasCanvases = [];
  let measurements = 0,
    copies = 0;
  const math = Object.create(Math);
  math.random = () => {
    stats.random++;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (const name of ['exp', 'round'])
    math[name] = (...args) => {
      stats[name]++;
      return Math[name](...args);
    };
  const target = () => {
    const listeners = new Map();
    return {
      addEventListener(name, fn, options) {
        if (options?.signal?.aborted) return;
        const group = listeners.get(name) ?? new Set();
        listeners.set(name, group);
        group.add(fn);
        options?.signal?.addEventListener('abort', () => group.delete(fn), { once: true });
      },
      emit(name, event = {}) {
        listeners.get(name)?.forEach((fn) => fn(event));
      },
      removeEventListener(name, fn) {
        listeners.get(name)?.delete(fn);
      },
      listenerCount() {
        return [...listeners.values()].reduce((n, group) => n + group.size, 0);
      },
    };
  };
  let state;
  const resetState = () => {
    state = {
      font: '10px sans-serif',
      fillStyle: '#000',
      shadowColor: 'transparent',
      shadowBlur: 0,
    };
  };
  resetState();
  const ctx = {
    measureText() {
      measurements++;
      const size = Number.parseFloat(state.font);
      return {
        actualBoundingBoxLeft: 1,
        actualBoundingBoxRight: size,
        actualBoundingBoxAscent: size,
        actualBoundingBoxDescent: size * 0.2,
      };
    },
    drawImage() {
      copies++;
    },
    setTransform(...args) {
      paints.push(['transform', ...args]);
    },
    fillRect(...args) {
      paints.push(['rect', ...args, state.fillStyle, state.shadowBlur]);
    },
    fillText(text, x, y) {
      stats.glyphs++;
      if (state.shadowBlur === 0 && !state.fillStyle.startsWith('rgba(0, 255, 65,')) wakes++;
      paints.push([
        'glyph',
        text,
        x,
        y,
        state.font,
        state.fillStyle,
        state.shadowColor,
        state.shadowBlur,
      ]);
    },
  };
  for (const name of Object.keys(state))
    Object.defineProperty(ctx, name, {
      get: () => state[name],
      set(value) {
        if (name in stats) stats[name]++;
        state[name] = value;
      },
    });
  class Canvas {
    style = {};
    bounds = { width, height, left: 48, top: 72 };
    getContext() {
      return ctx;
    }
    getBoundingClientRect() {
      return this.bounds;
    }
    set width(value) {
      this.backingWidth = value;
      resetState();
    }
    get width() {
      return this.backingWidth;
    }
    set height(value) {
      this.backingHeight = value;
      resetState();
    }
    get height() {
      return this.backingHeight;
    }
  }
  const canvas = new Canvas();
  const win = Object.assign(target(), {
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: dpr,
  });
  win.requestAnimationFrame = (fn) => {
    frames.set(++nextFrame, fn);
    return nextFrame;
  };
  win.cancelAnimationFrame = (id) => frames.delete(id);
  const doc = target();
  if (clip || withFonts) doc.fonts = Object.assign(target(), { status: 'loaded' });
  if (withFonts) Object.assign(doc.fonts, { ready: Promise.resolve(), load: async () => [] });
  const makeHeadCache = (options) =>
    createHeadGlyphCache({
      ...options,
      schedule: (run) => {
        const id = ++nextFrame;
        idleTasks.set(id, run);
        return id;
      },
      cancel: (id) => idleTasks.delete(id),
      createBitmap: async () => ({ close() {} }),
      createCanvas() {
        const ctx = {
          measureText: () => ({
            actualBoundingBoxLeft: 1,
            actualBoundingBoxRight: 32,
            actualBoundingBoxAscent: 32,
            actualBoundingBoxDescent: 6,
          }),
          setTransform() {},
          clearRect() {},
          drawImage() {},
          fillText() {},
        };
        const canvas = { width: 300, height: 150, getContext: () => ctx };
        atlasCanvases.push(canvas);
        return canvas;
      },
    });
  const media = { matches: fine };
  const sandbox = vm.createContext({
    Math: math,
    advanceTrail,
    paintTail,
    glyphPadding,
    fastUnit: math.random,
    randomIndex,
    chars: MATRIX_CHARACTERS,
    matrixFont: MATRIX_CODE_FONT,
    createHeadGlyphCache: withFonts ? makeHeadCache : createHeadGlyphCache,
    createGlyphBounds,
    glyphIntersectsViewport,
    window: win,
    cancelAnimationFrame: win.cancelAnimationFrame,
    document: doc,
    HTMLCanvasElement: Canvas,
    AbortController: globalThis.AbortController,
    performance: { now: () => clock },
    matchMedia: () => media,
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
  });
  const mount = vm.runInContext(
    source.replace(/^import[\s\S]*?;\r?\n/gm, '').replace('export function', 'function') +
      '\nmountMatrixRain;',
    sandbox
  );
  const options = { sizing, fps, onPointerMove: () => pointerEvents++ };
  const control = mount(canvas, options);
  assert.equal(mount(canvas, options), control, 'mounting remains idempotent');
  const notifications = [];
  const unsubscribe = control.subscribeFrame((now) => notifications.push(now));
  return {
    stats,
    control,
    unsubscribe,
    notifications,
    fonts: doc.fonts,
    cacheStats: () => ({
      measurements,
      copies,
      idleTasks: idleTasks.size,
      fontListeners: doc.fonts?.listenerCount(),
      pixels: atlasCanvases.reduce((n, canvas) => n + canvas.width * canvas.height, 0),
      frames: frames.size,
    }),
    fontEvent(name, status) {
      doc.fonts.status = status;
      doc.fonts.emit(name);
    },
    async flushAtlases() {
      while (idleTasks.size) {
        const [id, run] = idleTasks.entries().next().value;
        idleTasks.delete(id);
        await run();
      }
    },
    snapshot(visibleOnly = false) {
      const result = {
        paints: visibleOnly
          ? paints.filter((paint) => {
              if (paint[0] !== 'glyph') return true;
              const size = Number.parseFloat(paint[4]);
              return glyphIntersectsViewport(
                { left: 1, right: size, top: size, bottom: size * 0.2 },
                paint[2],
                paint[3],
                canvas.bounds.width,
                canvas.bounds.height,
                paint[7],
                Math.min(2, win.devicePixelRatio)
              );
            })
          : paints,
        random: stats.random,
        pointerEvents,
        backing: [canvas.width, canvas.height],
      };
      paints = [];
      return result;
    },
    step(now) {
      clock = now;
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn(now));
      assert.ok(frames.size <= 1, 'at most one rain frame is scheduled');
    },
    pointer(x, y) {
      doc.emit('mousemove', { clientX: x, clientY: y });
    },
    leave: () => doc.emit('pointerleave'),
    resize(w = Math.round(width * 0.8), h = Math.round(height * 0.7), ratio = 3) {
      win.innerWidth = w;
      win.innerHeight = h;
      win.devicePixelRatio = ratio;
      canvas.bounds = { width: win.innerWidth, height: win.innerHeight, left: 24, top: 36 };
      win.emit('resize');
    },
    setFine: (value) => (media.matches = value),
    get wakes() {
      return wakes;
    },
  };
}

for (const cacheDpr of [1, 1.25, 1.5, 2])
  test(`font/cache/clipping lifetimes compose at DPR ${cacheDpr}`, async () => {
    const f = harness(optimized, {
      width: 320,
      height: 180,
      dpr: cacheDpr,
      fine: false,
      sizing: 'viewport',
      fps: 45,
      withFonts: true,
    });
    const settle = async () => {
      for (let i = 0; i < 8; i++) await Promise.resolve();
    };
    assert.equal(f.cacheStats().fontListeners, 4, 'both independent caches listen to font changes');
    f.control.start();
    await settle();
    await f.flushAtlases();
    assert(f.cacheStats().pixels > 0);
    f.step(1);
    await f.flushAtlases();
    f.step(40);
    const ready = f.cacheStats();
    assert.equal(ready.measurements, new Set(MATRIX_CHARACTERS).size * 3);
    assert(ready.copies > 0, 'exercise ready head atlases together with clipping');
    f.step(40);
    assert.equal(f.cacheStats().measurements, ready.measurements);
    f.fontEvent('loading', 'loading');
    assert.equal(f.cacheStats().pixels, 0, 'release old font rasters immediately');
    const copies = f.cacheStats().copies;
    f.step(80);
    assert.equal(f.cacheStats().copies, copies, 'loading uses native heads');
    assert.equal(
      f.cacheStats().measurements,
      ready.measurements,
      'loading bypasses clipping metrics'
    );
    f.fontEvent('loadingdone', 'loaded');
    await settle();
    await f.flushAtlases();
    f.step(120);
    await f.flushAtlases();
    f.step(160);
    assert.equal(
      f.cacheStats().measurements,
      ready.measurements * 2,
      'font event invalidated ink metrics'
    );
    assert(f.cacheStats().copies > copies, 'new font atlases are usable again');
    f.fontEvent('loading', 'loading');
    f.fontEvent('loadingdone', 'loaded');
    await settle();
    assert(f.cacheStats().idleTasks > 0);
    f.control.dispose();
    f.control.dispose();
    const disposed = f.cacheStats();
    assert.deepEqual(
      {
        listeners: disposed.fontListeners,
        pixels: disposed.pixels,
        tasks: disposed.idleTasks,
        frames: disposed.frames,
      },
      { listeners: 0, pixels: 0, tasks: 0, frames: 0 }
    );
    f.fontEvent('loadingdone', 'loaded');
    await settle();
    await f.flushAtlases();
    f.step(160);
    assert.deepEqual(f.cacheStats(), disposed, 'late font events cannot revive disposed work');
  });

test('offscreen clipping preserves visible draw order, randomness and frame subscriptions', (t) => {
  const options = { width: 1440, height: 900, dpr: 2, fine: false, sizing: 'viewport', fps: 45 };
  const before = harness(baseline, options),
    after = harness(optimized, { ...options, clip: true });
  assert.deepEqual(after.snapshot(true), before.snapshot(true));
  before.control.start();
  after.control.start();
  for (let frame = 1; frame <= 600; frame++) {
    // Compare the synchronous reference on a paint tick. Skipped ticks are tested separately.
    if (frame === 301) {
      before.resize();
      after.resize();
    }
    const time = (frame * 1000) / 60;
    before.step(time);
    after.step(time);
    assert.deepEqual(after.snapshot(true), before.snapshot(true));
    assert.deepEqual(after.notifications, before.notifications);
  }
  assert(after.stats.glyphs < before.stats.glyphs * 0.8);
  t.diagnostic(
    JSON.stringify({ beforeTextCalls: before.stats.glyphs, afterTextCalls: after.stats.glyphs })
  );
  before.control.dispose();
  after.control.dispose();
});

for (const options of [
  { width: 1440, height: 900, dpr: 1, fine: true, sizing: 'viewport', fps: 45 },
  { width: 375, height: 812, dpr: 3, fine: false, sizing: 'viewport', fps: 60 },
  { width: 320, height: 180, dpr: 2, fine: true, sizing: 'element', fps: 15 },
  { width: 1920, height: 1080, dpr: 2, fine: true, sizing: 'viewport', fps: NaN },
]) {
  test(`rain retains the unlit reference despite pointer input: ${options.width}px ${options.sizing}, ${options.fps} FPS`, (t) => {
    // The old renderer's coarse-pointer path is the reference appearance without wake.
    const before = harness(baseline, { ...options, fine: false }),
      after = harness(optimized, options);
    const both = (fn) => [before, after].forEach(fn);
    const compare = () => {
      assert.deepEqual(after.snapshot(), before.snapshot());
      assert.deepEqual(after.notifications, before.notifications);
    };
    compare();
    both((run) => {
      run.control.start();
      run.control.resume();
    });
    let now = 0;
    for (let i = 0; i < 480; i++) {
      if (i === 80) both((run) => run.control.pause());
      if (i === 86) both((run) => run.control.resume());
      if (i === 184) both((run) => run.resize());
      if (i === 240) both((run) => run.setFine(false));
      if (i === 260) after.setFine(options.fine);
      if (i === 300) both((run) => run.unsubscribe());
      if (i % 35 < 12)
        both((run) =>
          run.pointer(90 + ((i * 37) % options.width), 80 + ((i * 19) % options.height))
        );
      if (i % 35 === 12) both((run) => run.leave());
      now += [16, 17, 33, 80, 250, 5][i % 6];
      both((run) => run.step(now));
      compare();
    }
    assert.equal(after.wakes, 0, 'neither fine nor coarse pointers wake glyphs');
    assert.equal(after.stats.glyphs, before.stats.glyphs);
    for (const key of ['font', 'shadowColor', 'shadowBlur', 'exp', 'round'])
      assert.ok(after.stats[key] < before.stats[key], `${key} work is reduced`);
    t.diagnostic(JSON.stringify({ before: before.stats, after: after.stats }));
    both((run) => {
      run.control.dispose();
      run.control.dispose();
      run.pointer(100, 100);
      run.step(now + 1000);
    });
    compare();
  });
}

test('resize bursts commit once on a painted frame and preserve columns on height and DPR changes', () => {
  const f = harness(optimized, {
    width: 320,
    height: 180,
    dpr: 1,
    fine: false,
    sizing: 'viewport',
    fps: 45,
  });
  f.control.start();
  const initial = f.snapshot();
  for (let i = 0; i < 10; i++) f.resize(320, 200 + i, 2);
  f.step(100);
  const first = f.snapshot();
  assert.equal(first.random, initial.random);
  assert.deepEqual(first.backing, [640, 418]);
  assert.equal(first.paints.filter((p) => p[0] === 'transform').length, 1);
  f.resize(320, 209, 2);
  f.step(135);
  const same = f.snapshot();
  assert.ok(!same.paints.some((p) => p[0] === 'transform'));
  for (let i = 0; i < 10; i++) f.resize(400 + i, 240, 1);
  f.step(140);
  assert.deepEqual(f.snapshot(), { ...same, paints: [] });
  f.step(170);
  const changed = f.snapshot();
  assert.deepEqual(changed.backing, [409, 240]);
  assert.equal(changed.paints.filter((p) => p[0] === 'transform').length, 1);
  assert.ok(changed.paints.some((p) => p[0] === 'glyph'));
  f.control.dispose();
});
