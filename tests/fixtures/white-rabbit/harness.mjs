import assert from 'node:assert/strict';
import vm from 'node:vm';
import { sampleRabbitSilhouette } from '../../../packages/theme/src/effects/white-rabbit/rabbit-silhouette.js';
export function fixture(
  source,
  {
    mode = 'scatter',
    reduced = false,
    fine = true,
    available = true,
    width = 22,
    height = 28,
    dpr = 2,
  } = {}
) {
  const stats = { contexts: 0, paths: 0, hits: 0, sizes: 0, layouts: 0, clears: 0, random: 0 };
  const frames = new Map(),
    paints = [],
    listeners = new Set();
  let clock = 100,
    pathData = 'rabbit';
  const { canvas, element, trigger } = createElements(available, stats, listeners, paints);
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
  const sandbox = createEnvironment(
    { element, document, media, dpr },
    { stats, frames },
    () => clock
  );
  const mount = vm.runInContext(
    source.replace(/^import[^;]+;\s*/gm, '').replace('export function', 'function') +
      '\nmountWhiteRabbit;',
    sandbox
  );
  const control = mount(trigger, element, { mode });
  assert.equal(mount(trigger, element, { mode }), control);
  return createControls(
    {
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
      sandbox,
    },
    {
      time(value) {
        clock = value;
      },
      setPath(value) {
        pathData = value;
      },
    }
  );
}

function createControls(
  {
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
    sandbox,
  },
  { time: setTime, setPath }
) {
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
      setTime(time);
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn(time));
      assert(frames.size <= 1);
    },
    time(value) {
      setTime(value);
    },
    setPath(value) {
      setPath(value);
    },
    setDpr(value) {
      sandbox.devicePixelRatio = value;
    },
    snapshot() {
      return JSON.parse(JSON.stringify(paints.splice(0)));
    },
  };
}
function recordPaints(stats, paints) {
  let state;
  function resetState() {
    state = {
      font: '10px sans-serif',
      textAlign: 'start',
      textBaseline: 'alphabetic',
      shadowBlur: 0,
      shadowColor: 'transparent',
      fillStyle: '#000',
      strokeStyle: '#000',
    };
  }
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
  for (const key of Object.keys(state)) {
    Object.defineProperty(ctx, key, {
      get: () => state[key],
      set: (value) => {
        state[key] = value;
      },
    });
  }
  return { ctx, resetState };
}

function createElements(available, stats, listeners, paints) {
  const { ctx, resetState } = recordPaints(stats, paints);
  class Element {
    dataset = {};
    addEventListener(name, fn, options) {
      const entry = { target: this, name, fn };
      listeners.add(entry);
      options?.signal?.addEventListener('abort', () => listeners.delete(entry), { once: true });
    }
    emit(name, event = {}) {
      for (const entry of [...listeners]) {
        if (entry.target === this && entry.name === name) {
          entry.fn(event);
        }
      }
    }
    contains(el) {
      return el === this;
    }
    removeAttribute(name) {
      if (name === 'data-decoding') {
        delete this.dataset.decoding;
      }
    }
  }
  const trigger = new Element(),
    element = new Element();
  let backingWidth = 0,
    backingHeight = 0;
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
  return { canvas, trigger, element };
}

function createEnvironment({ element, document, media, dpr }, { stats, frames }, now) {
  let seed = 12345,
    next = 0;
  const math = Object.create(Math);
  math.random = () => {
    stats.random++;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  return vm.createContext({
    HTMLElement: element.constructor,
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
    performance: { now },
    requestAnimationFrame: (fn) => {
      frames.set(++next, fn);
      return next;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  });
}
