import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeckView } from '../packages/theme/src/scripts/music/deck-view.js';
import { initAboutReadingUi } from '../packages/theme/src/scripts/about/reading-ui.js';
import { mount } from '../packages/theme/src/scripts/music/effects/matrix.js';

function node() {
  let writes = 0;
  const attributes = new Map();
  const target = new globalThis.EventTarget();
  const properties = { textContent: '', hidden: false, value: '', max: '', disabled: false };
  for (const key of Object.keys(properties)) {
    Object.defineProperty(target, key, {
      configurable: true,
      get: () => properties[key],
      set: (value) => {
        writes++;
        properties[key] = value;
      },
    });
  }
  return Object.assign(target, {
    dataset: {},
    style: {
      setProperty() {
        writes++;
      },
    },
    getAttribute: (key) => attributes.get(key) ?? null,
    setAttribute(key, value) {
      writes++;
      attributes.set(key, value);
    },
    removeAttribute(key) {
      attributes.delete(key);
    },
    writes: () => writes,
  });
}

test('deck view skips identical writes, defers hidden details and refreshes them on expansion', () => {
  const nodes = new Map();
  function get(key) {
    if (!nodes.has(key)) {
      nodes.set(key, node());
    }
    return nodes.get(key);
  }
  const root = node();
  root.querySelector = get;
  for (const action of ['play', 'expand']) {
    get(`[data-action="${action}"]`).querySelector = () => get(`${action}-label`);
  }
  const track = node();
  track.dataset.track = '1';
  const details = node();
  root.querySelectorAll = (selector) => (selector === '[data-track]' ? [track] : [details]);
  const view = createDeckView(
    root,
    [
      { title: 'One', artist: 'A' },
      { title: 'Two', artist: 'B' },
    ],
    {
      play: 'Play',
      pause: 'Pause',
      open: 'Open',
      close: 'Close',
      playing: 'Playing',
      mute: 'Mute',
      unmute: 'Unmute',
    }
  );
  const state = { trackIndex: 0, status: 'playing', currentTime: 1, duration: 100, volume: 0.5 };
  function writes() {
    return [root, details, track, ...nodes.values()].reduce((sum, el) => sum + el.writes(), 0);
  }
  view.render(state, false);
  const before = writes();
  view.render({ ...state }, false);
  assert.equal(writes(), before);
  view.render(state, true);
  const hiddenWrites = get('[data-time]').writes();
  view.render({ ...state, currentTime: 65, trackIndex: 1, volume: 0 }, true);
  assert.equal(get('[data-time]').writes(), hiddenWrites);
  assert.equal(get('[data-eyebrow]').textContent, 'Two');
  view.render({ ...state, currentTime: 65, trackIndex: 1, volume: 0 }, false);
  assert.equal(get('[data-time]').textContent, '1:05 / 1:40');
  assert.equal(get('[data-title]').textContent, 'Two');
  assert.equal(get('[data-action="mute"]').getAttribute('aria-pressed'), 'true');
  assert.equal(track.getAttribute('aria-pressed'), 'true');
  assert.equal(details.hidden, false);
});

function environment(t) {
  const keys = [
    'window',
    'document',
    'ResizeObserver',
    'requestAnimationFrame',
    'cancelAnimationFrame',
    'matchMedia',
  ];
  const cleanups = [];
  const saved = keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]);
  t.after(() => {
    cleanups.forEach((fn) => fn());
    for (const [key, descriptor] of saved) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        delete globalThis[key];
      }
    }
  });
  const frames = new Map();
  let serial = 0;
  globalThis.requestAnimationFrame = (fn) => {
    frames.set(++serial, fn);
    return serial;
  };
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);
  globalThis.window = Object.assign(new globalThis.EventTarget(), {
    scrollY: 0,
    innerHeight: 1000,
  });
  globalThis.window.requestAnimationFrame = globalThis.requestAnimationFrame;
  globalThis.window.cancelAnimationFrame = globalThis.cancelAnimationFrame;
  globalThis.window.setTimeout = globalThis.setTimeout;
  globalThis.window.clearTimeout = globalThis.clearTimeout;
  const observers = [];
  globalThis.ResizeObserver = class {
    constructor(fn) {
      this.fn = fn;
      observers.push(this);
    }
    observe() {}
    disconnect() {
      this.disconnected = true;
    }
  };
  return {
    cleanups,
    frames,
    observers,
    flush() {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn());
    },
  };
}

test('About scroll coalesces, handles resize and thresholds, and cancels work on teardown', (t) => {
  const env = environment(t);
  const progress = node(),
    back = node(),
    toast = node();
  const messages = [],
    toggles = [];
  toast.classList = { add() {}, remove() {} };
  Object.defineProperty(toast, 'textContent', {
    configurable: true,
    set: (value) => {
      messages.push(value);
    },
  });
  back.classList = { toggle: (...args) => toggles.push(args) };
  const page = { scrollTop: 0, scrollHeight: 2000 };
  globalThis.document = {
    documentElement: page,
    querySelector: (key) =>
      ({ '.hacker-progress': progress, '.hacker-back-to-top': back, '.hacker-toast': toast })[key],
  };
  const dispose = initAboutReadingUi({}, false);
  env.cleanups.push(dispose);
  function scroll(y) {
    globalThis.window.scrollY = y;
    globalThis.window.dispatchEvent(new globalThis.Event('scroll'));
  }
  scroll(10);
  scroll(500);
  scroll(950);
  assert.equal(env.frames.size, 1);
  env.flush();
  assert.equal(messages.length, 3);
  assert.deepEqual(toggles, [
    ['visible', false],
    ['visible', true],
  ]);
  const writes = progress.writes();
  scroll(950);
  env.flush();
  assert.equal(progress.writes(), writes);
  page.scrollHeight = 3000;
  env.observers.at(-1).fn();
  env.flush();
  assert.equal(progress.writes(), writes + 1);
  scroll(100);
  dispose();
  assert.equal(env.frames.size, 0);
  assert.ok(env.observers.every((observer) => observer.disconnected));
});

test('matrix reflection measures once per frame using the latest pointer and cancels on hide', (t) => {
  const env = environment(t);
  const reduced = Object.assign(new globalThis.EventTarget(), { matches: false });
  const fine = Object.assign(new globalThis.EventTarget(), { matches: true });
  globalThis.matchMedia = (query) => (query.includes('reduced') ? reduced : fine);
  const reflection = { style: {} };
  const surface = Object.assign(node(), {
    firstElementChild: reflection,
    lastElementChild: node(),
    remove() {},
  });
  globalThis.document = { createElement: () => surface };
  const root = node();
  let reads = 0;
  root.append = () => {};
  root.getBoundingClientRect = () => {
    reads++;
    return { left: 10, top: 20 };
  };
  const effect = mount(root);
  env.cleanups.push(() => effect.destroy());
  function move(x) {
    return root.dispatchEvent(
      Object.assign(new globalThis.Event('pointermove'), {
        clientX: x,
        clientY: 100,
        pointerType: 'mouse',
      })
    );
  }
  move(10);
  move(40);
  move(200);
  assert.equal(reads, 0);
  assert.equal(env.frames.size, 1);
  env.flush();
  assert.equal(reads, 1);
  assert.equal(reflection.style.transform, 'translate(80px, 5px)');
  move(300);
  effect.setState({ playing: true, visible: false });
  assert.equal(env.frames.size, 0);
  effect.setState({ playing: true, visible: true });
  move(300);
  fine.matches = false;
  fine.dispatchEvent(new globalThis.Event('change'));
  assert.equal(env.frames.size, 0);
  env.flush();
  assert.equal(reads, 1);
});

test('deck controller refreshes the view on expand and BFCache restoration', async (t) => {
  const env = environment(t);
  const { mountMusicDeck } = await import('../packages/theme/src/scripts/music/deck.js');
  const { root, buttons, get, detail } = createDeckNodes();
  const narrow = Object.assign(new globalThis.EventTarget(), { matches: false });
  globalThis.window.matchMedia = () => narrow;
  const tracks = [
    { src: '/one.mp3', title: 'One', artist: 'A' },
    { src: '/two.mp3', title: 'Two', artist: 'B' },
  ];
  // Data modules exercise the same three dynamic-import boundaries used by emitted assets.
  function dataModule(source) {
    return `data:text/javascript,${encodeURIComponent(source)}`;
  }
  Object.assign(root.dataset, {
    core: dataModule(`export function createPlayer() {
      let listener;
      let state = { trackIndex: 0, currentTime: 0, duration: 100, volume: .5, status: 'paused' };
      const emit = () => listener?.({...state});
      return {
        selectTrack(trackIndex, currentTime = 0) { state = {...state, trackIndex, currentTime}; emit(); },
        setVolume(volume) { state = {...state, volume}; emit(); },
        subscribe(fn) { listener = fn; emit(); },
        pause() { state.status = 'paused'; emit(); },
        destroy() { listener = undefined; }
      };
    }`),
    storage: dataModule(`let state; export const readMusicState = () => state;
      export const writeMusicState = (_storage, next) => { state = next; };`),
    view: new globalThis.URL('../packages/theme/src/scripts/music/deck-view.js', import.meta.url)
      .href,
    tracks: JSON.stringify(tracks),
    labels: JSON.stringify({ open: 'Open', close: 'Close' }),
    initiallyCollapsed: 'true',
  });
  const services = {
    ...(await import(root.dataset.core)),
    ...(await import(root.dataset.storage)),
  };
  const dispose = await mountMusicDeck(root, services);
  env.cleanups.push(dispose);
  const click = new globalThis.Event('click');
  Object.defineProperty(click, 'target', { value: buttons[1] });
  root.dispatchEvent(click);
  assert.equal(detail.hidden, false);
  assert.equal(get('[data-title]').textContent, 'One');
  globalThis.window.dispatchEvent(new globalThis.Event('pagehide'));
  const storage = await import(root.dataset.storage);
  storage.writeMusicState(null, {
    src: '/two.mp3',
    time: 65,
    volume: 0,
    collapsed: false,
    shouldResume: false,
  });
  const show = new globalThis.Event('pageshow');
  Object.defineProperty(show, 'persisted', { value: true });
  globalThis.window.dispatchEvent(show);
  assert.equal(get('[data-title]').textContent, 'Two');
  assert.equal(get('[data-time]').textContent, '1:05 / 1:40');
  assert.equal(get('[data-action="mute"]').getAttribute('aria-pressed'), 'true');
  assert.equal(root.getAttribute('data-collapsed'), 'false');
});

function createDeckNodes() {
  const nodes = new Map();
  function get(key) {
    if (!nodes.has(key)) {
      nodes.set(key, node());
    }
    return nodes.get(key);
  }
  const root = node();
  root.querySelector = get;
  const buttons = ['play', 'expand', 'mute'].map((action) => {
    const button = get(`[data-action="${action}"]`);
    button.dataset.action = action;
    button.querySelector = () => get(`${action}-label`);
    button.closest = () => button;
    return button;
  });
  const detail = node();
  root.querySelectorAll = (selector) => {
    if (selector === 'button') {
      return buttons;
    }
    return selector === '[data-track]' ? [] : [detail];
  };
  return { root, buttons, get, detail };
}
