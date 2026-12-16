import {
  advanceTrail,
  paintColumnTail,
} from '../../../packages/theme/src/effects/matrix-rain/trail.js';
import { glyphPadding } from '../../../packages/theme/src/effects/matrix-rain/glyph-padding.js';
import { randomIndex } from '../../../packages/theme/src/utils/random/index.js';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHeadGlyphCache } from '../../../packages/theme/src/effects/matrix-rain/head-glyph-cache.js';
import {
  createGlyphBounds,
  glyphIntersectsViewport,
  headVisible,
} from '../../../packages/theme/src/effects/matrix-rain/glyph-bounds.js';
import {
  MATRIX_CHARACTERS,
  MATRIX_CODE_FONT,
} from '../../../packages/theme/src/effects/matrix-rain/glyphs.js';

// Record effective state at each paint, rather than requiring redundant setters to match.
// This compares rendering commands, not browser rasterization or GPU performance.
export function harness(
  source,
  { width, height, dpr, fine, sizing, fps, clip = false, withFonts = false }
) {
  const stats = { random: 0, exp: 0, round: 0, font: 0, shadowColor: 0, shadowBlur: 0, glyphs: 0 };

  const frames = new Map(),
    idleTasks = new Map(),
    atlasCanvases = [];
  const trace = { paints: [], wakes: 0, measurements: 0, copies: 0 };
  let clock = 0,
    pointerEvents = 0,
    nextFrame = 0;
  const math = createMath(stats);
  const { canvas, Canvas } = createCanvas(width, height, createContext(trace, stats));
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
  const doc = createDocument(clip, withFonts);
  const makeHeadCache = createCacheFactory(idleTasks, atlasCanvases, () => ++nextFrame);
  const media = { matches: fine };
  const sandbox = vm.createContext({
    Math: math,
    advanceTrail,
    paintColumnTail,
    glyphPadding,
    fastUnit: math.random,
    randomIndex,
    chars: MATRIX_CHARACTERS,
    matrixFont: MATRIX_CODE_FONT,
    createHeadGlyphCache: withFonts ? makeHeadCache : createHeadGlyphCache,
    createGlyphBounds,
    headVisible,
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
    ...cacheControls({ doc, frames, idleTasks, atlasCanvases }, trace),
    ...frameControls(
      { canvas, win, doc, media, frames },
      { width, height, stats, trace },
      () => pointerEvents,
      (value) => {
        clock = value;
      }
    ),
  };
}

function createMath(stats) {
  let seed = 0xabc123;
  const math = Object.create(Math);
  math.random = () => {
    stats.random++;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (const name of ['exp', 'round']) {
    math[name] = (...args) => {
      stats[name]++;
      return Math[name](...args);
    };
  }
  return math;
}
function target() {
  const listeners = new Map();
  return {
    addEventListener(name, fn, options) {
      if (options?.signal?.aborted) {
        return;
      }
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
}

function createContext(trace, stats) {
  let state;
  function resetState() {
    state = {
      font: '10px sans-serif',
      fillStyle: '#000',
      shadowColor: 'transparent',
      shadowBlur: 0,
    };
  }
  resetState();
  const ctx = {
    measureText() {
      trace.measurements++;
      const size = Number.parseFloat(state.font);
      return {
        actualBoundingBoxLeft: 1,
        actualBoundingBoxRight: size,
        actualBoundingBoxAscent: size,
        actualBoundingBoxDescent: size * 0.2,
      };
    },
    drawImage() {
      trace.copies++;
    },
    setTransform(...args) {
      trace.paints.push(['transform', ...args]);
    },
    fillRect(...args) {
      trace.paints.push(['rect', ...args, state.fillStyle, state.shadowBlur]);
    },
    fillText(text, x, y) {
      stats.glyphs++;
      if (state.shadowBlur === 0 && !state.fillStyle.startsWith('rgba(0, 255, 65,')) {
        trace.wakes++;
      }
      trace.paints.push([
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
  for (const name of Object.keys(state)) {
    Object.defineProperty(ctx, name, {
      get: () => state[name],
      set(value) {
        if (name in stats) {
          stats[name]++;
        }
        state[name] = value;
      },
    });
  }
  return { ctx, resetState };
}
function createCanvas(width, height, { ctx, resetState }) {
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
  return { canvas, Canvas };
}
function createCacheFactory(idleTasks, atlasCanvases, nextId) {
  return function makeHeadCache(options) {
    return createHeadGlyphCache({
      ...options,
      schedule: (run) => {
        const id = nextId();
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
  };
}
function cacheControls({ doc, frames, idleTasks, atlasCanvases }, trace) {
  return {
    fonts: doc.fonts,
    cacheStats: () => ({
      measurements: trace.measurements,
      copies: trace.copies,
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
  };
}
function frameControls(
  { canvas, win, doc, media, frames },
  { width, height, stats, trace },
  getPointerEvents,
  setClock
) {
  return {
    snapshot(visibleOnly = false) {
      const result = {
        paints: visibleOnly
          ? trace.paints.filter((paint) => {
              if (paint[0] !== 'glyph') {
                return true;
              }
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
          : trace.paints,
        random: stats.random,
        pointerEvents: getPointerEvents(),
        backing: [canvas.width, canvas.height],
      };
      trace.paints = [];
      return result;
    },
    step(now) {
      setClock(now);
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
      return trace.wakes;
    },
  };
}

function createDocument(clip, withFonts) {
  const doc = target();
  if (clip || withFonts) {
    doc.fonts = Object.assign(target(), { status: 'loaded' });
  }
  if (withFonts) {
    Object.assign(doc.fonts, { ready: Promise.resolve(), load: async () => [] });
  }
  return doc;
}
