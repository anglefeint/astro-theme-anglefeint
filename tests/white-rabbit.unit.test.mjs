import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { URL } from 'node:url';
import { sampleRabbitSilhouette } from '../packages/theme/src/effects/white-rabbit/rabbit-silhouette.js';

const beforeSource = fs.readFileSync(
  new URL('./fixtures/white-rabbit/baseline.js', import.meta.url),
  'utf8'
);
const afterSource = fs.readFileSync(
  new URL('../packages/theme/src/effects/white-rabbit/white-rabbit.js', import.meta.url),
  'utf8'
);
function fixture(
  source,
  {
    mode = 'scatter',
    reduced = false,
    fine = true,
    available = true,
    width = 22,
    height = 28,
    dpr = 2,
    baseline = false,
  } = {}
) {
  const stats = { contexts: 0, paths: 0, hits: 0, sizes: 0, layouts: 0, clears: 0, random: 0 };
  const frames = new Map(),
    paints = [],
    listeners = new Set();
  let next = 0,
    clock = 100,
    seed = 12345,
    pathData = 'rabbit';
  let state;
  const resetState = () => {
    state = {
      font: '10px sans-serif',
      textAlign: 'start',
      textBaseline: 'alphabetic',
      shadowBlur: 0,
      shadowColor: 'transparent',
      fillStyle: '#000',
      strokeStyle: '#000',
    };
  };
  resetState();
  const stack = [];
  const ctx = {
    save() {
      stack.push({ ...state });
    },
    restore() {
      state = stack.pop();
    },
    setTransform() {},
    clearRect() {
      stats.clears++;
    },
    isPointInPath(path, x, y) {
      stats.hits++;
      return x > 5 && x < (path.data === 'rabbit' ? 25 : 20) && y < 31;
    },
    fillText(...args) {
      paints.push([
        'text',
        ...args,
        {
          font: state.font,
          textAlign: state.textAlign,
          textBaseline: state.textBaseline,
          fillStyle: state.fillStyle,
          shadowBlur: state.shadowBlur,
          shadowColor: state.shadowBlur ? state.shadowColor : 'irrelevant',
        },
      ]);
    },
    beginPath() {},
    moveTo(x, y) {
      this.line = [x, y];
    },
    lineTo(x, y) {
      this.line.push(x, y);
    },
    stroke() {
      paints.push([
        'line',
        ...this.line,
        {
          strokeStyle: state.strokeStyle,
          shadowColor: state.shadowColor,
          shadowBlur: state.shadowBlur,
        },
      ]);
    },
  };
  for (const key of Object.keys(state))
    Object.defineProperty(ctx, key, {
      get: () => state[key],
      set: (value) => {
        state[key] = value;
      },
    });
  class Element {
    dataset = {};
    addEventListener(name, fn, options) {
      const entry = { target: this, name, fn };
      listeners.add(entry);
      options?.signal?.addEventListener('abort', () => listeners.delete(entry), { once: true });
    }
    emit(name, event = {}) {
      for (const entry of [...listeners])
        if (entry.target === this && entry.name === name) entry.fn(event);
    }
    contains(el) {
      return el === this;
    }
    removeAttribute(name) {
      if (name === 'data-decoding') delete this.dataset.decoding;
    }
  }
  const trigger = new Element(),
    element = new Element();
  let backingWidth = baseline ? 300 : 0,
    backingHeight = baseline ? 150 : 0;
  const canvas = {
    getContext() {
      stats.contexts++;
      return available ? ctx : null;
    },
    get width() {
      return backingWidth;
    },
    set width(value) {
      backingWidth = value;
      stats.sizes++;
      resetState();
    },
    get height() {
      return backingHeight;
    },
    set height(value) {
      backingHeight = value;
      stats.sizes++;
      resetState();
    },
  };
  const rect = { width, height };
  const icon = {
    getBoundingClientRect() {
      stats.layouts++;
      return rect;
    },
    querySelector: () => ({ getAttribute: () => pathData }),
  };
  element.querySelector = (selector) => ({ canvas, svg: icon })[selector];
  const media = { reduced: { matches: reduced }, fine: { matches: fine } };
  const document = { hidden: false, activeElement: null };
  const math = Object.create(Math);
  math.random = () => {
    stats.random++;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const sandbox = vm.createContext({
    HTMLElement: Element,
    AbortController: globalThis.AbortController,
    document,
    matchMedia: (query) => (query.includes('reduced') ? media.reduced : media.fine),
    devicePixelRatio: dpr,
    Math: math,
    fastUnit: math.random,
    sampleRabbitSilhouette,
    Path2D: class {
      constructor(data) {
        this.data = data;
        stats.paths++;
      }
    },
    performance: { now: () => clock },
    requestAnimationFrame: (fn) => {
      frames.set(++next, fn);
      return next;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  });
  const mount = vm.runInContext(
    source.replace(/^import[^;]+;\s*/gm, '').replace('export function', 'function') +
      '\nmountWhiteRabbit;',
    sandbox
  );
  const control = mount(trigger, element, { mode });
  assert.equal(mount(trigger, element, { mode }), control);
  return {
    control,
    trigger,
    element,
    canvas,
    stats,
    paints,
    frames,
    listeners,
    document,
    media,
    rect,
    enter() {
      trigger.emit('pointerenter', { pointerType: 'mouse' });
    },
    leave() {
      trigger.emit('pointerleave');
    },
    focus() {
      document.activeElement = trigger;
      trigger.emit('focusin');
    },
    blur() {
      document.activeElement = null;
      trigger.emit('focusout', { relatedTarget: null });
    },
    step(time) {
      clock = time;
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn(time));
      assert(frames.size <= 1);
    },
    time(value) {
      clock = value;
    },
    setPath(value) {
      pathData = value;
    },
    setDpr(value) {
      sandbox.devicePixelRatio = value;
    },
    snapshot() {
      return JSON.parse(JSON.stringify(paints.splice(0)));
    },
  };
}

for (const mode of ['scatter', 'rain', 'rebuild', 'scan'])
  test(`rabbit preserves ${mode} paint commands and random sequence through replay/resize`, () => {
    const before = fixture(beforeSource, { mode, baseline: true }),
      after = fixture(afterSource, { mode });
    for (let replay = 0; replay < 3; replay++) {
      const start = 100 + replay * 1500;
      if (replay === 1)
        for (const f of [before, after]) {
          f.rect.width = 13;
          f.rect.height = 19;
          f.setDpr(1.5);
          f.control.reset();
        }
      if (replay === 2) for (const f of [before, after]) f.setPath('changed-rabbit');
      for (const f of [before, after]) {
        f.time(start);
        f.enter();
      }
      for (const elapsed of [0, 16, 34, 70, 105, 350, 551, 700, 899, 950, 1000]) {
        before.step(start + elapsed);
        after.step(start + elapsed);
        assert.deepEqual(after.snapshot(), before.snapshot());
        assert.equal(after.stats.random, before.stats.random);
      }
      assert.equal(after.frames.size, 0);
      assert.equal(after.element.dataset.decoding, undefined);
      before.leave();
      after.leave();
    }
    before.control.dispose();
    after.control.dispose();
  });

test('unused rabbits allocate no contexts, sample no geometry and schedule no work', () => {
  const group = Array.from({ length: 9 }, () => fixture(afterSource));
  for (const f of group) {
    f.control.resume();
    f.control.pause();
    f.control.resume();
    f.control.reset();
    assert.deepEqual(f.stats, {
      contexts: 0,
      paths: 0,
      hits: 0,
      sizes: 0,
      layouts: 0,
      clears: 0,
      random: 0,
    });
    assert.equal(f.frames.size, 0);
    assert.equal(f.canvas.width * f.canvas.height, 0);
    f.control.dispose();
    assert.equal(f.listeners.size, 0);
    assert.equal(f.stats.sizes, 0, 'disposing an unused zero-sized canvas also avoids resets');
  }
});

test('100 replays reuse one context and silhouette without backing reallocation', (t) => {
  const before = fixture(beforeSource, { baseline: true }),
    after = fixture(afterSource);
  for (let i = 0; i < 100; i++)
    for (const f of [before, after]) {
      f.time(i * 1200 + 100);
      f.enter();
      f.step(i * 1200 + 140);
      f.step(i * 1200 + 1100);
      f.leave();
    }
  assert.equal(after.stats.contexts, 1);
  assert.equal(after.stats.hits, 56);
  assert.equal(after.stats.paths, 1);
  assert.equal(after.stats.sizes, 2);
  assert.equal(before.stats.hits, 5600);
  assert.equal(before.stats.paths, 100);
  assert.equal(before.stats.sizes, 200);
  assert.equal(after.stats.random, before.stats.random);
  assert.equal(after.frames.size, 0);
  t.diagnostic(JSON.stringify({ before: before.stats, after: after.stats }));
  before.control.dispose();
  after.control.dispose();
});

test('pause stops frames, resize/DPR reuse shape, changed paths invalidate it, disposal rejects late callbacks', () => {
  const f = fixture(afterSource);
  f.focus();
  f.step(140);
  const late = [...f.frames.values()][0];
  f.control.pause();
  assert.equal(f.frames.size, 0);
  f.control.resume();
  assert.equal(f.frames.size, 1);
  assert.equal(f.stats.hits, 56);
  f.control.reset();
  f.rect.width = 13;
  f.rect.height = 19;
  f.setDpr(3);
  f.control.resume();
  assert.equal(f.stats.hits, 56);
  assert.equal(f.canvas.width, 26);
  assert.equal(f.canvas.height, 38);
  f.control.pause();
  f.setPath('changed');
  f.control.resume();
  assert.equal(f.stats.hits, 112);
  f.control.dispose();
  f.control.dispose();
  assert.equal(f.listeners.size, 0);
  assert.equal(f.frames.size, 0);
  assert.equal(f.canvas.width + f.canvas.height, 0);
  const stats = { ...f.stats };
  late(500);
  f.control.resume();
  f.enter();
  assert.deepEqual(f.stats, stats);
});

for (const options of [{ reduced: true }, { fine: false }])
  test(`static preference avoids unused Canvas (${JSON.stringify(options)})`, () => {
    const f = fixture(afterSource, options);
    f.enter();
    f.step(150);
    assert.equal(f.stats.contexts, 0);
    assert.equal(f.frames.size, 0);
    f.control.dispose();
  });

test('touch, hidden/zero-size visuals and unsupported Canvas keep SVG without repeated acquisition', () => {
  const touch = fixture(afterSource);
  touch.trigger.emit('pointerenter', { pointerType: 'touch' });
  assert.equal(touch.stats.contexts, 0);
  touch.control.dispose();
  const hidden = fixture(afterSource);
  hidden.document.hidden = true;
  hidden.enter();
  assert.equal(hidden.stats.contexts, 0);
  hidden.control.dispose();
  const zero = fixture(afterSource, { width: 0 });
  zero.enter();
  assert.equal(zero.stats.contexts, 0);
  zero.control.dispose();
  const missing = fixture(afterSource, { available: false });
  for (let i = 0; i < 3; i++) {
    missing.enter();
    missing.leave();
  }
  assert.equal(missing.stats.contexts, 1);
  assert.equal(missing.frames.size, 0);
  assert.equal(missing.element.dataset.decoding, undefined);
  missing.control.dispose();
});

test('sampler restores transform state even if hit testing fails', () => {
  let restored = false;
  assert.throws(() =>
    sampleRabbitSilhouette(
      {
        save() {},
        setTransform() {},
        isPointInPath() {
          throw Error('failed');
        },
        restore() {
          restored = true;
        },
      },
      {}
    )
  );
  assert.equal(restored, true);
});
