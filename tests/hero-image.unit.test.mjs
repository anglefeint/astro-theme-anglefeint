import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initHeroCanvas } from '../packages/theme/src/scripts/blogpost/hero-canvas.js';

function fixture(
  t,
  { cached = true, reduced = false, contextAvailable = true, edgeFailure = false, idle = true } = {}
) {
  const saved = ['window', 'document', 'IntersectionObserver', 'Image'].map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  const frames = new Map(),
    timers = new Map(),
    idles = new Map();
  const buffers = [],
    draws = [],
    classes = new Set();
  const rect = { width: 32, height: 16 };
  let next = 0,
    reads = 0,
    writes = 0,
    contextCalls = 0,
    intersection,
    disconnects = 0;
  function makeCanvas() {
    let width = 300,
      height = 150;
    const ctx = {
      clearRect() {},
      fillRect() {},
      drawImage(...args) {
        draws.push(args);
      },
      getImageData(_x, _y, w, h) {
        reads++;
        if (edgeFailure) throw new Error('unreadable canvas');
        return { data: new Uint8ClampedArray(w * h * 4) };
      },
      createImageData(w, h) {
        return { data: new Uint8ClampedArray(w * h * 4) };
      },
      putImageData() {},
      createLinearGradient() {
        return { addColorStop() {} };
      },
    };
    const buffer = {
      style: {},
      getContext() {
        contextCalls++;
        return contextAvailable ? ctx : null;
      },
      get width() {
        return width;
      },
      set width(v) {
        width = v;
        writes++;
      },
      get height() {
        return height;
      },
      set height(v) {
        height = v;
        writes++;
      },
    };
    buffers.push(buffer);
    return buffer;
  }
  const canvas = makeCanvas();
  const image = Object.assign(new globalThis.EventTarget(), {
    complete: cached,
    naturalWidth: 1200,
    naturalHeight: 600,
    currentSrc: 'https://site.test/first.webp',
    dataset: {
      edgeSources: JSON.stringify({
        '/first.webp': '/first.edge.webp',
        '/second.webp': '/second.edge.webp',
      }),
    },
  });
  const root = {
    dataset: {},
    querySelector: (selector) =>
      ({
        '.hero-canvas': canvas,
        '.hero-canvas-wrap': {
          classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
        },
        '.hero-stack': { getBoundingClientRect: () => rect },
        '.hero-base-image': image,
      })[selector],
  };
  const document = Object.assign(new globalThis.EventTarget(), {
    hidden: false,
    baseURI: 'https://site.test/',
    readyState: 'complete',
    querySelector: () => root,
    createElement: makeCanvas,
  });
  const schedule = (map) => (fn) => {
    const id = ++next;
    map.set(id, fn);
    return id;
  };
  const window = Object.assign(new globalThis.EventTarget(), {
    devicePixelRatio: 1,
    setTimeout: schedule(timers),
    clearTimeout: (id) => timers.delete(id),
    requestAnimationFrame: schedule(frames),
    cancelAnimationFrame: (id) => frames.delete(id),
  });
  if (idle)
    Object.assign(window, {
      requestIdleCallback: schedule(idles),
      cancelIdleCallback: (id) => idles.delete(id),
    });
  globalThis.Image = class {
    naturalWidth = 600;
    naturalHeight = 300;
    async decode() {
      if (edgeFailure) throw new Error('missing edge derivative');
    }
  };
  globalThis.window = window;
  globalThis.document = document;
  globalThis.IntersectionObserver = class {
    constructor(callback) {
      intersection = callback;
    }
    observe(element) {
      assert.equal(element, root);
    }
    disconnect() {
      disconnects++;
    }
  };
  const dispose = initHeroCanvas(reduced);
  t.after(() => {
    dispose();
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  const flush = (map) => {
    const pending = [...map];
    map.clear();
    for (const [, fn] of pending) fn();
  };
  const step = (time) => {
    assert.equal(frames.size, 1);
    const [id, fn] = frames.entries().next().value;
    frames.delete(id);
    fn(time);
  };
  return {
    canvas,
    buffers,
    image,
    root,
    rect,
    window,
    document,
    draws,
    classes,
    frames,
    timers,
    idles,
    dispose,
    step,
    prepare: async () => {
      flush(idles);
      await Promise.resolve();
      await Promise.resolve();
    },
    flushTimers: async () => {
      flush(timers);
      await Promise.resolve();
      await Promise.resolve();
    },
    resize: async () => {
      window.dispatchEvent(new globalThis.Event('resize'));
      flush(timers);
      await Promise.resolve();
      await Promise.resolve();
    },
    load: () => {
      image.complete = true;
      image.dispatchEvent(new globalThis.Event('load'));
    },
    visible: (visible) => intersection([{ isIntersecting: visible }]),
    hidden: (hidden) => {
      document.hidden = hidden;
      document.dispatchEvent(new globalThis.Event('visibilitychange'));
    },
    stats: () => ({ reads, writes, draws: draws.length, contextCalls, disconnects }),
  };
}

for (const cached of [false, true]) {
  test(`intro reuses the ${cached ? 'cached' : 'loading'} DOM image, then stops and releases all backing buffers`, async (t) => {
    const f = fixture(t, { cached });
    assert.equal(f.stats().contextCalls, 0, 'ordinary image paints before deferred preparation');
    if (!cached) {
      f.load();
    }
    await f.prepare();
    assert.equal(f.root.dataset.heroState, 'intro');
    assert.equal(f.buffers.length, 3);
    const sourceDraw = f.draws.find((args) => args[0] === f.image);
    assert.equal(sourceDraw.length, 5, 'draw the complete source without source-pixel cropping');
    assert.deepEqual(sourceDraw.slice(1), [0, 0, 32, 16]);
    f.step(0);
    f.step(1800);
    f.step(4299);
    assert.equal(f.frames.size, 1);
    f.step(4300);
    assert.equal(f.root.dataset.heroState, 'steady');
    assert.equal(f.classes.has('ready'), false);
    assert.equal(f.frames.size + f.timers.size + f.idles.size, 0);
    assert.ok(f.buffers.every((c) => c.width === 0 && c.height === 0));
    const before = f.stats();
    f.image.currentSrc = 'https://site.test/second.webp';
    f.load();
    f.rect.width = 40;
    await f.resize();
    f.hidden(true);
    f.hidden(false);
    f.visible(false);
    f.visible(true);
    assert.deepEqual(
      f.stats(),
      before,
      'steady source/size/visibility changes do not recreate Canvas work'
    );
    assert.equal(f.frames.size + f.timers.size + f.idles.size, 0);
  });
}

test('intro retains same-size reuse, DPR cap, resize debounce and same-size image refresh', async (t) => {
  const f = fixture(t);
  await f.prepare();
  const before = f.stats();
  for (let i = 0; i < 5; i++) await f.resize();
  assert.deepEqual(f.stats(), before);
  f.rect.width = 40;
  await f.resize();
  assert.equal(f.canvas.width, 40);
  assert.equal(f.stats().reads, 0);
  f.window.devicePixelRatio = 2;
  await f.resize();
  assert.equal(f.canvas.width, 80);
  assert.equal(f.canvas.height, 32);
  const capped = f.stats();
  f.window.devicePixelRatio = 3;
  await f.resize();
  assert.deepEqual(f.stats(), capped);
  f.rect.width = 40.1;
  await f.resize();
  assert.equal(f.canvas.style.width, '40.1px');
  assert.deepEqual(f.stats(), capped);
  f.image.naturalWidth = 1600;
  f.image.naturalHeight = 800;
  f.load();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(f.stats().reads, 0);
  assert.deepEqual(
    f.draws
      .filter((a) => a[0] === f.image)
      .at(-1)
      .slice(1, 5),
    [0, 0, 80, 32]
  );
  for (let i = 0; i < 3; i++) f.window.dispatchEvent(new globalThis.Event('resize'));
  assert.equal(f.timers.size, 1);
});

for (const [label, imageSize, viewport, dpr] of [
  ['mobile density-corrected', [400, 225], [320, 160], 3],
  ['mobile full resolution', [1200, 675], [320, 160], 3],
  ['desktop wide monitor', [1200, 675], [600, 200], 1],
  ['portrait source', [600, 1200], [320, 160], 2],
]) {
  test(`whole-source fill drawing spans the monitor for ${label}`, async (t) => {
    const f = fixture(t);
    [f.image.naturalWidth, f.image.naturalHeight] = imageSize;
    [f.rect.width, f.rect.height] = viewport;
    f.window.devicePixelRatio = dpr;
    await f.prepare();
    const draws = f.draws.filter((args) => args[0] === f.image);
    assert.equal(
      draws.length,
      1,
      'base rasterization draws the whole responsive source; edges are prebuilt'
    );
    const targets = [f.buffers[1]];
    draws.forEach((args, index) => {
      assert.equal(args.length, 5, 'responsive source coordinates must not be supplied');
      const [, x, y, width, height] = args;
      const target = targets[index];
      assert.deepEqual(
        [x, y, width, height],
        [0, 0, target.width, target.height],
        'the entire source fills the compact monitor, allowing nonuniform scaling'
      );
    });
  });
}

test('offscreen and hidden states pause intro and CSS ambient; completion never restarts the loop', async (t) => {
  const f = fixture(t);
  await f.prepare();
  f.step(100);
  f.visible(false);
  assert.equal(f.frames.size, 0);
  assert.equal(f.root.dataset.heroPaused, 'true');
  f.visible(true);
  assert.equal(f.frames.size, 1);
  f.hidden(true);
  assert.equal(f.frames.size, 0);
  f.hidden(false);
  f.step(4500);
  assert.equal(f.root.dataset.heroState, 'intro', 'hidden time does not consume the reveal');
  f.step(8800);
  assert.equal(f.root.dataset.heroState, 'steady');
  f.hidden(true);
  assert.equal(f.root.dataset.heroPaused, 'true');
  f.hidden(false);
  assert.equal(f.root.dataset.heroPaused, 'false');
  assert.equal(f.frames.size, 0);
});

test('reduced motion uses the ordinary image without creating contexts or scheduling intro work', async (t) => {
  const f = fixture(t, { reduced: true });
  f.load();
  await f.resize();
  assert.equal(f.root.dataset.heroState, 'steady');
  assert.equal(f.stats().contextCalls, 0);
  assert.equal(f.frames.size + f.idles.size + f.timers.size, 0);
});

test('missing Canvas support retains the steady ordinary image', async (t) => {
  const f = fixture(t, { contextAvailable: false });
  await f.prepare();
  assert.equal(f.root.dataset.heroState, 'steady');
  assert.equal(f.frames.size, 0);
});

test('edge download failure retains pixel reconstruction without client pixel analysis', async (t) => {
  const warn = globalThis.console.warn;
  globalThis.console.warn = () => {};
  try {
    const f = fixture(t, { edgeFailure: true });
    await f.prepare();
    assert.equal(f.root.dataset.heroState, 'intro');
    f.step(0);
    f.step(1200);
    assert.equal(f.stats().reads, 0);
    f.step(2500);
    assert.equal(f.root.dataset.heroState, 'steady');
    assert.ok(f.buffers.every((c) => c.width === 0 && c.height === 0));
    assert.equal(f.frames.size, 0);
  } finally {
    globalThis.console.warn = warn;
  }
});

test('load/timer fallback and image errors end without leaving deferred work', async (t) => {
  const f = fixture(t, { idle: false });
  assert.equal(f.timers.size, 1);
  await f.flushTimers();
  assert.equal(f.frames.size, 1);
  f.image.dispatchEvent(new globalThis.Event('error'));
  assert.equal(f.root.dataset.heroState, 'steady');
  assert.equal(f.frames.size + f.timers.size, 0);
});

for (const prepared of [false, true]) {
  test(`disposal cancels pending work and releases prepared=${prepared} intro`, async (t) => {
    const f = fixture(t);
    if (prepared) {
      await f.prepare();
      f.window.dispatchEvent(new globalThis.Event('resize'));
    }
    f.dispose();
    assert.equal(f.frames.size + f.timers.size + f.idles.size, 0);
    assert.equal(f.root.dataset.heroState, undefined);
    assert.equal(f.stats().disconnects, 1);
    if (prepared) assert.ok(f.buffers.every((c) => c.width === 0 && c.height === 0));
    const before = f.stats();
    f.load();
    await f.resize();
    assert.deepEqual(f.stats(), before);
  });
}

test('missing edge mapping still reconstructs the selected image', async (t) => {
  const f = fixture(t);
  f.image.dataset.edgeSources = '{}';
  await f.prepare();
  assert.equal(f.root.dataset.heroState, 'intro');
  f.step(0);
  f.step(1250);
  assert.equal(f.stats().reads, 0);
  f.step(2500);
  assert.equal(f.root.dataset.heroState, 'steady');
});

test('pixel reveal reuses only the current sample and invalidates it on image preparation or size changes', async (t) => {
  const f = fixture(t);
  f.rect.width = 320;
  f.rect.height = 160;
  await f.prepare();
  const sampleCount = () => f.draws.filter((args) => args[0] === f.buffers[1]).length;
  const composites = () => f.draws.filter((args) => args[0] === f.buffers[2]).length;
  f.step(0);
  f.step(1800);
  f.step(1801);
  f.step(1802);
  assert.equal(sampleCount(), 1);
  assert.equal(composites(), 3, 'every reveal frame still composites the current sample');
  f.step(2800);
  assert.equal(sampleCount(), 2, 'a new block size produces a fresh sample');
  await f.resize();
  f.step(2801);
  assert.equal(sampleCount(), 2, 'equivalent prepare preserves it');
  f.load();
  await Promise.resolve();
  await Promise.resolve();
  f.step(2802);
  assert.equal(sampleCount(), 3, 'same-URL image load refreshes the base and sample');
  f.image.currentSrc = 'https://site.test/second.webp';
  f.load();
  await Promise.resolve();
  await Promise.resolve();
  f.step(2803);
  assert.equal(sampleCount(), 4, 'a new source must not reuse old pixels');
  f.window.devicePixelRatio = 2;
  await f.resize();
  f.step(2804);
  assert.equal(sampleCount(), 5, 'a changed backing size invalidates the sample');
});
