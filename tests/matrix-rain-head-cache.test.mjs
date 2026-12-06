import test from 'node:test';
import assert from 'node:assert/strict';
import { createHeadGlyphAtlas } from '../packages/theme/src/effects/matrix-rain/head-glyph-atlas.js';
import { createHeadGlyphCache } from '../packages/theme/src/effects/matrix-rain/head-glyph-cache.js';

const style = { font: '22px monospace', color: 'rgba(216, 255, 229, 1)', glow: 8 };
function fixture() {
  const canvases = [],
    paints = [],
    copies = [],
    tasks = new Map(),
    listeners = new Map();
  let next = 0;
  const createCanvas = () => {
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
  };
  const fonts = {
    ready: Promise.resolve(),
    load: async () => [],
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: (name) => listeners.delete(name),
  };
  return {
    canvases,
    paints,
    copies,
    tasks,
    listeners,
    fonts,
    createCanvas,
    target: { drawImage: (...args) => copies.push(args) },
    schedule: (run) => {
      tasks.set(++next, run);
      return next;
    },
    cancel: (id) => tasks.delete(id),
    drain() {
      while (tasks.size) {
        const [id, run] = tasks.entries().next().value;
        tasks.delete(id);
        run();
      }
    },
  };
}
const settle = async () => {
  for (let i = 0; i < 8; i++) await Promise.resolve();
};

test('atlas rasterizes unique heads once and preserves physical-pixel placement and glow margins', () => {
  const f = fixture();
  const atlas = createHeadGlyphAtlas({
    characters: 'ABA',
    ...style,
    dpr: 2,
    createCanvas: f.createCanvas,
  });
  assert.equal(f.paints.length, 2);
  for (const p of f.paints) {
    assert.equal(p.font, style.font);
    assert.equal(p.color, style.color);
    assert.equal(p.glow, 8);
    assert.deepEqual(p.transform, [2, 0, 0, 2, 0, 0]);
    assert.ok(p.args[1] * 2 >= 3 * style.glow + 4);
    assert.ok(p.args[2] * 2 >= 3 * style.glow + 4);
  }
  assert.equal(atlas.draw(f.target, 'A', 22, 44), true);
  assert.equal(atlas.draw(f.target, 'A', 22, 44), true);
  assert.equal(f.paints.length, 2, 'animation copies pixels without rasterizing more text');
  const [, sx, sy, sw, sh, dx, dy, dw, dh] = f.copies[0];
  assert.equal(sw, dw * 2);
  assert.equal(sh, dh * 2);
  assert.equal(dx * 2 + f.paints[0].args[1] * 2 - sx, 44);
  assert.equal(dy * 2 + f.paints[0].args[2] * 2 - sy, 88);
  assert.equal(atlas.draw(f.target, '?', 22, 44), false);
  assert.equal(atlas.draw(f.target, 'A', 22.25, 44), false);
  atlas.dispose();
  atlas.dispose();
  assert.equal(f.canvases[0].width, 0);
  assert.equal(f.canvases[0].height, 0);
  assert.equal(atlas.draw(f.target, 'A', 22, 44), false);
});

test('unsupported pixel phases, unavailable contexts and oversized atlases retain native fallback', () => {
  const f = fixture();
  for (const dpr of [0, 1.25, 1.5, 3, NaN])
    assert.equal(
      createHeadGlyphAtlas({ characters: 'A', ...style, dpr, createCanvas: f.createCanvas }),
      undefined
    );
  assert.equal(f.canvases.length, 0);
  assert.equal(
    createHeadGlyphAtlas({
      characters: 'A',
      ...style,
      dpr: 2,
      createCanvas: () => ({ getContext: () => null }),
    }),
    undefined
  );
  assert.equal(
    createHeadGlyphAtlas({
      characters: 'A',
      ...style,
      glow: 10000,
      dpr: 2,
      createCanvas: f.createCanvas,
    }),
    undefined
  );
});

test('cache waits for fonts, invalidates on font/scale changes and ignores canceled idle work', async () => {
  const f = fixture();
  const cache = createHeadGlyphCache({ characters: 'AB', fontFamily: 'monospace', ...f });
  cache.configure([style], 2);
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), false);
  assert.equal(f.tasks.size, 0, 'mounting paused does not rasterize atlases');
  cache.resume();
  await settle();
  assert.equal(f.tasks.size, 1);
  const obsolete = [...f.tasks.values()][0];
  const replacement = { ...style, font: '13px monospace' };
  cache.configure([replacement], 1);
  obsolete();
  assert.equal(f.tasks.size, 1, 'obsolete task cannot cancel the replacement');
  f.drain();
  assert.equal(cache.draw(f.target, 'A', 0, 0, style), false);
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), true);
  cache.pause();
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), false);
  cache.resume();
  assert.equal(f.tasks.size, 0, 'cached atlases survive pause and resume');
  f.listeners.get('loading')();
  assert.equal(f.canvases[0].width, 0);
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), false);
  f.listeners.get('loadingdone')();
  await settle();
  f.drain();
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), true);
  cache.configure([replacement], 1.25);
  assert.equal(f.tasks.size, 0);
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement), false);
  cache.configure([replacement], 2);
  assert.equal(f.tasks.size, 1);
  cache.dispose();
  cache.dispose();
  assert.equal(f.tasks.size, 0);
  assert.equal(f.listeners.size, 0);
  assert.ok(f.canvases.every((c) => c.width === 0 && c.height === 0));
});

test('equivalent resize styles reuse completed and pending atlases without retaining old keys', async () => {
  const f = fixture();
  const first = { ...style },
    second = { ...style, font: '13px monospace' };
  const cache = createHeadGlyphCache({ characters: 'AB', fontFamily: 'monospace', ...f });
  cache.configure([first, second], 2);
  cache.resume();
  await settle();
  const [id, run] = f.tasks.entries().next().value;
  f.tasks.delete(id);
  run();
  assert.equal(f.canvases.length, 1);
  const pending = [...f.tasks.values()][0];
  const replacement = [{ ...first }, { ...second }];
  cache.configure(replacement, 2);
  assert.equal([...f.tasks.values()][0], pending, 'resize keeps the unfinished layer job');
  assert.equal(cache.draw(f.target, 'A', 0, 0, first), false);
  assert.equal(cache.draw(f.target, 'A', 0, 0, replacement[0]), true);
  f.drain();
  assert.equal(f.canvases.length, 2);
  const paints = f.paints.length;
  for (let i = 0; i < 10; i++) {
    replacement[0] = { ...first };
    replacement[1] = { ...second };
    cache.configure([...replacement], 2);
    assert.equal(cache.draw(f.target, 'A', 0, 0, replacement[0]), true);
  }
  assert.equal(f.tasks.size, 0);
  assert.equal(f.paints.length, paints, 'equivalent resizes do not rasterize heads again');
  assert.ok(f.canvases.every((c) => c.width > 0));
  cache.pause();
  cache.configure(
    replacement.map((s) => ({ ...s })),
    2
  );
  cache.resume();
  assert.equal(f.tasks.size, 0);
  cache.dispose();
  assert.ok(f.canvases.every((c) => c.width === 0));
});

test('changed raster parameters or DPR rebuild even when the style object is reused', async () => {
  const f = fixture(),
    current = { ...style };
  const cache = createHeadGlyphCache({ characters: 'AB', fontFamily: 'monospace', ...f });
  cache.configure([current], 2);
  cache.resume();
  await settle();
  f.drain();
  for (const [key, value] of [
    ['font', '13px monospace'],
    ['color', '#fff'],
    ['glow', 2],
  ]) {
    const old = f.canvases.at(-1);
    current[key] = value;
    cache.configure([current], 2);
    assert.equal(old.width, 0);
    assert.equal(cache.draw(f.target, 'A', 0, 0, current), false);
    f.drain();
    assert.equal(cache.draw(f.target, 'A', 0, 0, current), true);
  }
  const old = f.canvases.at(-1);
  cache.configure([{ ...current }], 1);
  assert.equal(old.width, 0);
  f.drain();
  assert.equal(f.canvases.length, 5);
  cache.dispose();
});

test('disposal during font readiness prevents loads/builds, and failed font loads remain safe', async () => {
  const f = fixture();
  let resolve,
    loads = 0;
  f.fonts.ready = new Promise((done) => {
    resolve = done;
  });
  f.fonts.load = async () => {
    loads++;
    return [];
  };
  const cache = createHeadGlyphCache({ characters: 'A', fontFamily: 'monospace', ...f });
  cache.configure([style], 2);
  cache.resume();
  cache.dispose();
  resolve();
  await settle();
  assert.equal(loads, 0);
  assert.equal(f.tasks.size, 0);
  const failed = fixture();
  failed.fonts.load = async () => {
    throw Error('font unavailable');
  };
  const fallback = createHeadGlyphCache({ characters: 'A', fontFamily: 'monospace', ...failed });
  fallback.configure([style], 2);
  fallback.resume();
  await settle();
  assert.equal(failed.tasks.size, 0);
  assert.equal(fallback.draw(failed.target, 'A', 0, 0, style), false);
  fallback.dispose();
});
