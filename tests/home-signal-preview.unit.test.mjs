import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { URL } from 'node:url';

test('failed preview stats.imports can retry, successful stats.imports are reused and stale failures do not clear a newer activation', async () => {
  const { activate, run, listeners, rejectFirst, timers, ui, stats } = await createPreview();
  activate();
  const pending = run();
  listeners.get('pointerleave')();
  activate();
  rejectFirst(new Error('temporary module failure'));
  await pending;
  assert.equal(timers.size, 1, 'obsolete rejection must leave the newer activation scheduled');
  await run();
  assert.equal(stats.imports, 2);
  assert.equal(stats.plays, 1);
  ui.pause();
  ui.resume();
  activate();
  await run();
  assert.equal(stats.imports, 2, 'success remains cached');
  assert.ok(stats.paused > 0);
  ui.dispose();
});

async function createPreview() {
  const source = await readFile(
    new URL('../packages/theme/src/scripts/home-signal-preview.js', import.meta.url),
    'utf8'
  );
  const timers = new Map(),
    listeners = new Map();
  let id = 0,
    key;
  const viewport = {},
    entrance = {},
    controller = new globalThis.AbortController();
  const panel = {
    dataset: {},
    style: { getPropertyValue: () => '100', removeProperty() {} },
    querySelector: (selector) => (selector === '.home-signal-viewport' ? viewport : entrance),
    getBoundingClientRect: () => ({ width: 100, height: 100 }),
    getClientRects: () => [1],
    contains: () => true,
    hasAttribute: () => false,
    addEventListener: (type, fn) => listeners.set(type, fn),
  };
  const { load, rejectFirst, stats } = createPassageLoader();
  const context = vm.createContext({
    mountKeyButton: (_, options) => {
      key = options;
      return { reset() {} };
    },
    document: { querySelector: () => panel, activeElement: null, addEventListener() {} },
    matchMedia: () => ({ matches: false }),
    clearTimeout: (id) => timers.delete(id),
    window: {
      setTimeout: (fn) => {
        const n = ++id;
        timers.set(n, fn);
        return n;
      },
      addEventListener() {},
    },
  });
  const init = vm.runInContext(
    source.replace(/^import .*;\r?\n/gm, '').replace('export function', 'function') +
      '\ninitSignalPreview;',
    context
  );
  const ui = init(controller.signal, load);
  function activate() {
    assert.notEqual(key.onStart(), false);
    key.onUnlock();
  }
  async function run() {
    const [n, fn] = timers.entries().next().value;
    timers.delete(n);
    await fn();
  }
  return {
    activate,
    run,
    listeners,
    rejectFirst,
    timers,
    ui,
    stats,
  };
}

function createPassageLoader() {
  let imports = 0,
    plays = 0,
    paused = 0;
  let rejectFirst;
  const first = new Promise((_, reject) => {
    rejectFirst = reject;
  });
  function load() {
    imports++;
    return imports === 1
      ? first
      : Promise.resolve({
          playPassage: () => {
            plays++;
            return Object.assign(() => {}, {
              pause() {
                paused++;
              },
              resume() {},
            });
          },
        });
  }
  return {
    load,
    rejectFirst,
    stats: {
      get imports() {
        return imports;
      },
      get plays() {
        return plays;
      },
      get paused() {
        return paused;
      },
    },
  };
}
