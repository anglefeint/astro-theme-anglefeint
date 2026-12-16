import { createXorshift } from '../packages/theme/src/utils/random/index.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import vm from 'node:vm';
import { bindCyberAtmosphere } from '../packages/theme/src/scripts/cyber-atmosphere-lifecycle.js';

function fixture(t, reduced = false) {
  const saved = ['window', 'document'].map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  const media = Object.assign(new globalThis.EventTarget(), { matches: reduced });
  const viewport = new globalThis.EventTarget();
  viewport.matchMedia = (query) => {
    assert.equal(query, '(prefers-reduced-motion: reduce)');
    return media;
  };
  const document = Object.assign(new globalThis.EventTarget(), { hidden: false });
  Object.assign(globalThis, { window: viewport, document });
  function element() {
    const attributes = new Map();
    return {
      getAttribute: (name) => attributes.get(name) ?? null,
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: (name) => attributes.delete(name),
    };
  }
  const layer = element(),
    spotlight = element(),
    host = element();
  const controller = {
    paused: false,
    disposals: 0,
    pause() {
      this.paused = true;
    },
    resume() {
      this.paused = false;
    },
    dispose() {
      this.disposals++;
    },
  };
  let disposed = 0;
  const dispose = bindCyberAtmosphere({
    controllers: [controller],
    layers: [layer],
    spotlights: [spotlight],
    host,
    onDispose: () => disposed++,
  });
  t.after(() => {
    dispose();
    for (const [key, descriptor] of saved) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        delete globalThis[key];
      }
    }
  });
  function pageEvent(type, persisted) {
    const event = new globalThis.Event(type);
    Object.assign(event, { persisted });
    viewport.dispatchEvent(event);
  }
  return {
    document,
    media,
    controller,
    layer,
    spotlight,
    host,
    dispose,
    pageEvent,
    disposed: () => disposed,
  };
}

test('ordinary visible PC has all effects running; hidden documents pause and resume', (t) => {
  const f = fixture(t);
  assert.equal(f.controller.paused, false);
  assert.equal(f.host.getAttribute('data-cyber-paused'), null);
  f.document.hidden = true;
  f.document.dispatchEvent(new globalThis.Event('visibilitychange'));
  assert.equal(f.controller.paused, true);
  assert.equal(f.layer.getAttribute('data-environment-paused'), '');
  assert.equal(f.spotlight.getAttribute('data-spotlight-paused'), '');
  f.document.hidden = false;
  f.document.dispatchEvent(new globalThis.Event('visibilitychange'));
  assert.equal(f.controller.paused, false);
  assert.equal(f.controller.disposals, 0);
});

test('only explicit reduced-motion preference pauses effects, with live recovery', (t) => {
  const f = fixture(t, true);
  assert.equal(f.controller.paused, true);
  f.media.matches = false;
  f.media.dispatchEvent(new globalThis.Event('change'));
  assert.equal(f.controller.paused, false);
  f.media.matches = true;
  f.media.dispatchEvent(new globalThis.Event('change'));
  assert.equal(f.controller.paused, true);
});

test('cached pages retain effects paused, restore once, and release resources on final navigation', (t) => {
  const f = fixture(t);
  f.pageEvent('pagehide', true);
  assert.equal(f.controller.paused, true);
  assert.equal(f.controller.disposals, 0);
  f.pageEvent('pageshow', true);
  assert.equal(f.controller.paused, false);
  f.pageEvent('pagehide', false);
  assert.equal(f.controller.disposals, 1);
  assert.equal(f.disposed(), 1);
  f.dispose();
  f.pageEvent('pageshow', false);
  assert.equal(f.controller.disposals, 1);
  assert.equal(f.host.getAttribute('data-cyber-paused'), null);
});

test('page replacement disposes all owned effects and detaches preference listeners', (t) => {
  const f = fixture(t);
  f.document.dispatchEvent(new globalThis.Event('astro:before-swap'));
  assert.equal(f.disposed(), 1);
  assert.equal(f.controller.disposals, 1);
  f.media.matches = true;
  f.media.dispatchEvent(new globalThis.Event('change'));
  assert.equal(f.host.getAttribute('data-cyber-paused'), null);
});

test('page adapter is idempotent and clears ownership after replacement for same-root remount', async (t) => {
  const f = fixture(t);
  class Element {}
  const root = new Element();
  f.document.querySelector = (selector) => (selector === '[data-cyber-rain]' ? root : null);
  f.document.querySelectorAll = () => [];
  f.document.body = f.host;
  const controllers = [];
  const source = await readFile(
    new URL('../packages/theme/src/scripts/cyber-rain-dust.js', import.meta.url),
    'utf8'
  );
  const init = vm.runInNewContext(
    source.replace(/^import .*;\r?\n/gm, '').replace('export function', 'function') +
      '\ninitCyberRainAndDust;',
    {
      document: f.document,
      HTMLElement: Element,
      bindCyberAtmosphere,
      createXorshift,
      performance: { now: () => 1 },
      location: { pathname: '/en/blog/' },
      mountCyberRain() {
        const controller = {
          disposals: 0,
          pause() {},
          resume() {},
          dispose() {
            this.disposals++;
          },
        };
        controllers.push(controller);
        return controller;
      },
      mountCyberDust() {
        assert.fail('dust is not mounted on Blog');
      },
    }
  );
  init();
  init();
  assert.equal(controllers.length, 1);
  f.document.dispatchEvent(new globalThis.Event('astro:before-swap'));
  assert.equal(controllers[0].disposals, 1);
  const dispose = init();
  try {
    assert.equal(controllers.length, 2);
  } finally {
    dispose();
  }
  assert.equal(controllers[1].disposals, 1);
});
