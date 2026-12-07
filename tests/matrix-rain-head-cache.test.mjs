import test from 'node:test';
import assert from 'node:assert/strict';
import { createHeadGlyphAtlas } from '../packages/theme/src/effects/matrix-rain/head-glyph-atlas.js';
import { createHeadGlyphCache } from '../packages/theme/src/effects/matrix-rain/head-glyph-cache.js';
import { createGlyphPhases } from '../packages/theme/src/effects/matrix-rain/glyph-phases.js';

const style = { font: '22px monospace', color: 'rgba(216, 255, 229, 1)', glow: 8 };
const grid = { xStep: 17, xOffset: 0, yStep: 13 };
const settle = async () => {
  for (let i = 0; i < 8; i++) await Promise.resolve();
};
function fixture() {
  const canvases = [],
    paints = [],
    copies = [],
    tasks = new Map(),
    listeners = new Map();
  let next = 0,
    closed = 0;
  const f = {
    canvases,
    paints,
    copies,
    tasks,
    listeners,
    createCanvas() {
      const ctx = {
        measureText: () => ({
          actualBoundingBoxLeft: 2,
          actualBoundingBoxRight: 15,
          actualBoundingBoxAscent: 20,
          actualBoundingBoxDescent: 4,
        }),
        setTransform(...args) {
          this.transform = args;
        },
        clearRect() {},
        drawImage() {},
        fillText(...args) {
          paints.push({
            args,
            font: this.font,
            color: this.fillStyle,
            glow: this.shadowBlur,
            transform: this.transform,
          });
        },
      };
      const canvas = { width: 300, height: 150, getContext: () => ctx };
      canvases.push(canvas);
      return canvas;
    },
    createBitmap: async () => ({
      close() {
        closed++;
      },
    }),
    fonts: {
      ready: Promise.resolve(),
      load: async () => [],
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: (name) => listeners.delete(name),
    },
    target: { drawImage: (...args) => copies.push(args) },
    schedule: (run) => {
      tasks.set(++next, run);
      return next;
    },
    cancel: (id) => tasks.delete(id),
    async one() {
      const [id, run] = tasks.entries().next().value;
      tasks.delete(id);
      await run();
      await settle();
    },
    async drain() {
      let count = 0;
      while (tasks.size) {
        assert(count++ < 100);
        await f.one();
      }
    },
    get closed() {
      return closed;
    },
  };
  return f;
}
function cacheFor(f, characters = 'AB') {
  return createHeadGlyphCache({ characters, fontFamily: 'monospace', ...f });
}
async function readyCache(f, current = style, dpr = 2) {
  const cache = cacheFor(f);
  cache.configure([current], dpr);
  cache.resume();
  await settle();
  await f.drain();
  return cache;
}

test('atlas prepares only demanded glyphs and preserves baseline, color and backing-pixel glow', async () => {
  const f = fixture(),
    atlas = createHeadGlyphAtlas({ characters: 'ABA', ...style, dpr: 2, ...f });
  assert.equal(f.paints.length, 0);
  assert.equal(atlas.draw(f.target, 'A', 22, 44), false);
  assert.equal(atlas.draw(f.target, 'A', 22, 44), false);
  await atlas.prepareBatch();
  assert.equal(f.paints.length, 1);
  const p = f.paints[0];
  assert.equal(p.font, style.font);
  assert.equal(p.color, style.color);
  assert.equal(p.glow, 8);
  assert.deepEqual(p.transform, [2, 0, 0, 2, 0, 0]);
  assert.equal(atlas.draw(f.target, 'A', 22, 44), true);
  const [, , , sw, sh, dx, dy, dw, dh] = f.copies[0];
  assert.equal(sw, dw * 2);
  assert.equal(sh, dh * 2);
  assert.equal(dx * 2 + p.args[1] * 2, 44);
  assert.equal(dy * 2 + p.args[2] * 2, 88);
  assert.equal(atlas.draw(f.target, '?', 22, 44), false);
  assert.equal(atlas.draw(f.target, 'A', 22.25, 44), false);
  assert.equal(atlas.pending, false);
  assert.equal(f.closed, 1);
  atlas.dispose();
  atlas.dispose();
  assert(f.canvases.every((c) => c.width === 0 && c.height === 0));
});

test('quarter-pixel phases cover exact positive and negative grid baselines without rounding', async () => {
  for (const dpr of [1.25, 1.5, 1.75]) {
    const f = fixture(),
      atlas = createHeadGlyphAtlas({ characters: 'A', ...style, dpr, pixelGrid: grid, ...f });
    for (let x = 0; x < 4; x++)
      for (let y = -4; y < 4; y++) atlas.draw(f.target, 'A', x * 17, y * 13);
    while (atlas.pending) await atlas.prepareBatch();
    for (let x = 0; x < 4; x++)
      for (let y = -4; y < 4; y++) {
        assert.equal(atlas.draw(f.target, 'A', x * 17, y * 13), true);
        const copy = f.copies.at(-1),
          paint = f.paints.find((p) => {
            const fraction = (n) => (((Math.round(n * 4) % 4) + 4) % 4) / 4;
            const fx = fraction(p.args[1] * dpr),
              fy = fraction(p.args[2] * dpr);
            return fx === (((x * 17 * dpr) % 1) + 1) % 1 && fy === (((y * 13 * dpr) % 1) + 1) % 1;
          });
        assert(paint, 'matching raster phase exists');
        const left = Math.ceil(2 * dpr) + 28,
          top = Math.ceil(20 * dpr) + 28;
        const fx = x * 17 * dpr - Math.floor(x * 17 * dpr);
        const fy = y * 13 * dpr - Math.floor(y * 13 * dpr);
        assert(Math.abs(copy[5] * dpr + left + fx - x * 17 * dpr) < 1e-9);
        assert(Math.abs(copy[6] * dpr + top + fy - y * 13 * dpr) < 1e-9);
      }
    assert.equal(f.paints.length, createGlyphPhases(dpr, grid).length);
    atlas.dispose();
  }
});

test('each asynchronous batch is bounded and duplicate in-flight requests do not rasterize again', async () => {
  const f = fixture();
  let resolve;
  f.createBitmap = () =>
    new Promise((done) => {
      resolve = done;
    });
  const chars = 'ABCDEFGHIJKLMNOPQRST',
    atlas = createHeadGlyphAtlas({ characters: chars, ...style, dpr: 1, ...f });
  for (const c of chars) atlas.draw(f.target, c, 0, 0);
  const work = atlas.prepareBatch();
  assert.equal(f.paints.length, 8);
  for (const c of chars.slice(0, 8)) atlas.draw(f.target, c, 0, 0);
  await atlas.prepareBatch();
  assert.equal(f.paints.length, 8);
  resolve({ close() {} });
  await work;
  atlas.dispose();
});

test('unsupported DPR/grid, missing bitmap support and oversize allocations use native fallback', () => {
  const f = fixture();
  for (const dpr of [0, 1.1, 1.25, 1.5, 3, NaN])
    assert.equal(createHeadGlyphAtlas({ characters: 'A', ...style, dpr, ...f }), undefined);
  assert.equal(f.canvases.length, 0);
  assert.equal(
    createHeadGlyphAtlas({ characters: 'A', ...style, dpr: 2, ...f, createBitmap: undefined }),
    undefined
  );
  assert.equal(
    createHeadGlyphAtlas({ characters: 'A', ...style, dpr: 2, ...f, glow: 10000 }),
    undefined
  );
  assert(f.canvases.every((c) => c.width === 0));
});

test('cache builds no glyphs until demand, schedules one job and reuses completed heads', async () => {
  const f = fixture(),
    cache = await readyCache(f);
  assert.equal(f.paints.length, 0);
  assert.equal(f.tasks.size, 0);
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), false);
  cache.draw(f.target, 'A', 0, 0, style);
  assert.equal(f.tasks.size, 1);
  await f.drain();
  assert.equal(f.paints.length, 1);
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), true);
  cache.pause();
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), false);
  cache.resume();
  assert.equal(f.tasks.size, 0);
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), true);
  cache.dispose();
  assert.equal(f.listeners.size, 0);
});

test('equivalent resizes rebind partial atlases and pending demand; grid value changes invalidate', async () => {
  const f = fixture(),
    original = { ...style, pixelGrid: { ...grid } },
    cache = await readyCache(f, original, 1.25);
  cache.draw(f.target, 'A', 0, 0, original);
  const pending = [...f.tasks.values()][0],
    replacement = { ...original, pixelGrid: { ...grid } };
  cache.configure([replacement], 1.25);
  assert.equal([...f.tasks.values()][0], pending);
  await f.drain();
  assert.equal(cache.draw(f.target, 'A', 0, 0, original), false);
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), true);
  const old = [...f.canvases];
  replacement.pixelGrid.xStep = 22;
  cache.configure([replacement], 1.25);
  assert(old.every((c) => c.width === 0));
  await f.drain();
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), false);
  await f.drain();
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), true);
  cache.dispose();
});

test('font changes clear ready pixels and metrics, canceled jobs and late bitmaps cannot revive disposal', async () => {
  const f = fixture(),
    cache = await readyCache(f);
  cache.draw(f.target, 'A', 0, 0, style);
  await f.drain();
  f.listeners.get('loading')();
  assert(f.canvases.every((c) => c.width === 0));
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), false);
  f.listeners.get('loadingdone')();
  await settle();
  await f.drain();
  let resolve,
    closed = 0;
  f.createBitmap = () =>
    new Promise((done) => {
      resolve = done;
    });
  // A separate cache captures the deferred bitmap factory.
  const other = cacheFor(f);
  other.configure([style], 2);
  other.resume();
  await settle();
  await f.drain();
  other.draw(f.target, 'A', 0, 0, style);
  const [id, run] = f.tasks.entries().next().value;
  f.tasks.delete(id);
  const work = run();
  other.dispose();
  resolve({
    close() {
      closed++;
    },
  });
  await work;
  assert.equal(closed, 1);
  assert.equal(f.tasks.size, 0);
  cache.dispose();
  assert(f.canvases.every((c) => c.width === 0));
});

test('stale scheduled work, bitmap failures and late font promises remain safe', async () => {
  const f = fixture(),
    cache = cacheFor(f);
  cache.configure([style], 2);
  cache.resume();
  await settle();
  const obsolete = [...f.tasks.values()][0];
  cache.configure([{ ...style, glow: 2 }], 2);
  await obsolete();
  await f.drain();
  assert.equal(f.canvases.length, 2);
  cache.dispose();
  const failed = fixture();
  failed.createBitmap = async () => {
    throw Error('bitmap failed');
  };
  const fallback = await readyCache(failed);
  fallback.draw(failed.target, 'A', 0, 0, style);
  await failed.drain();
  assert.equal(fallback.draw(failed.target, 'A', 0, 0, style), false);
  assert.equal(failed.tasks.size, 0);
  fallback.dispose();
  const late = fixture();
  let resolve,
    loads = 0;
  late.fonts.ready = new Promise((done) => {
    resolve = done;
  });
  late.fonts.load = async () => {
    loads++;
  };
  const disposed = cacheFor(late);
  disposed.configure([style], 2);
  disposed.resume();
  disposed.dispose();
  resolve();
  await settle();
  assert.equal(loads, 0);
  assert.equal(late.tasks.size, 0);
});

test('saved raster values detect mutations and DPR changes rather than trusting object identity', async () => {
  const f = fixture(),
    current = { ...style },
    cache = await readyCache(f, current);
  for (const [key, value] of [
    ['font', '13px monospace'],
    ['color', '#fff'],
    ['glow', 2],
  ]) {
    cache.draw(f.target, 'A', 0, 0, current);
    await f.drain();
    const old = [...f.canvases];
    current[key] = value;
    cache.configure([current], 2);
    assert(old.every((c) => c.width === 0));
    await f.drain();
    assert.equal(cache.draw(f.target, 'A', 0, 0, current), false);
    await f.drain();
    assert.equal(cache.draw(f.target, 'A', 0, 0, current), true);
  }
  const old = [...f.canvases];
  cache.configure([{ ...current }], 1);
  assert(old.every((c) => c.width === 0));
  await f.drain();
  cache.dispose();
});

test('pause during bitmap preparation preserves completed work without restarting a paused scheduler', async () => {
  const f = fixture();
  let resolve;
  f.createBitmap = () =>
    new Promise((done) => {
      resolve = done;
    });
  const cache = await readyCache(f);
  cache.draw(f.target, 'A', 0, 0, style);
  const [id, run] = f.tasks.entries().next().value;
  f.tasks.delete(id);
  const work = run();
  cache.pause();
  resolve({ close() {} });
  await work;
  assert.equal(f.tasks.size, 0);
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), false);
  cache.resume();
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), true);
  assert.equal(f.tasks.size, 0);
  cache.dispose();
});

test('pause cancels queued raster work and resume keeps the same demand', async () => {
  const f = fixture(),
    cache = await readyCache(f);
  cache.draw(f.target, 'A', 0, 0, style);
  const obsolete = [...f.tasks.values()][0];
  cache.pause();
  assert.equal(f.tasks.size, 0);
  await obsolete();
  assert.equal(f.paints.length, 0);
  cache.resume();
  await f.drain();
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), true);
  assert.equal(f.paints.length, 1);
  cache.dispose();
});

test('font rejection and unavailable drawing contexts retain native heads without retries', async () => {
  const f = fixture();
  f.fonts.load = async () => {
    throw Error('font unavailable');
  };
  const cache = cacheFor(f);
  cache.configure([style], 2);
  cache.resume();
  await settle();
  assert.equal(f.tasks.size, 0);
  assert.equal(f.canvases.length, 0);
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), false);
  cache.dispose();
  const unavailable = fixture();
  unavailable.createCanvas = () => ({ getContext: () => null });
  const fallback = await readyCache(unavailable);
  assert.equal(fallback.draw(unavailable.target, 'A', 0, 0, style), false);
  assert.equal(unavailable.tasks.size, 0);
  fallback.dispose();
});
