import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { URL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { createEffectScope } from '../packages/theme/src/scripts/effects/lifecycle.js';

async function fixture({ wide = false, reduced = false, rootPresent = true } = {}) {
  const media = Object.assign(new globalThis.EventTarget(), { matches: wide });
  const viewport = new globalThis.EventTarget();
  const root = {};
  const mounts = [];
  viewport.matchMedia = (query) => {
    assert.equal(query, '(width > 1300px)');
    return media;
  };
  const source = await readFile(
    new URL('../packages/theme/src/scripts/blogpost/red-queen-tv.js', import.meta.url),
    'utf8'
  );
  const context = vm.createContext({
    createEffectScope,
    window: viewport,
    document: { querySelector: () => (rootPresent ? root : null) },
    mountRedQueen: (element, options) => {
      assert.equal(element, root);
      const player = { ...options, stops: 0 };
      mounts.push(player);
      return () => {
        player.stops++;
      };
    },
    reduced,
  });
  const dispose = vm.runInContext(
    source.replace(/^import .*;\r?\n/gm, '').replace(/export /g, '') + '\ninitRedQueenTv(reduced);',
    context
  );
  const change = (matches) => {
    media.matches = matches;
    media.dispatchEvent(new globalThis.Event('change'));
  };
  return { mounts, media, viewport, change, dispose };
}

test('hidden article monitor never mounts; widening mounts once and narrowing releases it', async () => {
  const f = await fixture();
  try {
    assert.equal(f.mounts.length, 0);
    f.change(true);
    assert.equal(f.mounts.length, 1);
    assert.equal(f.mounts[0].autoPlay, true);
    f.change(true);
    assert.equal(f.mounts.length, 1);
    f.change(false);
    assert.equal(f.mounts[0].stops, 1);
    f.change(true);
    assert.equal(f.mounts.length, 2);
  } finally {
    f.dispose();
  }
  assert.equal(f.mounts[1].stops, 1);
  f.change(false);
  f.change(true);
  assert.equal(f.mounts.length, 2);
});

test('cached-page restoration rechecks width and releases the old player', async () => {
  const f = await fixture({ wide: true });
  try {
    assert.equal(f.mounts.length, 1);
    f.media.matches = false;
    f.viewport.dispatchEvent(new globalThis.Event('pageshow'));
    assert.equal(f.mounts[0].stops, 1);
    f.media.matches = true;
    f.viewport.dispatchEvent(new globalThis.Event('pageshow'));
    assert.equal(f.mounts.length, 2);
  } finally {
    f.dispose();
  }
});

test('reduced motion retains the player visibility fallback without autoplay; absent monitor is inert', async () => {
  const f = await fixture({ wide: true, reduced: true });
  assert.equal(f.mounts.length, 1);
  assert.equal(f.mounts[0].reducedMotion, true);
  assert.equal(f.mounts[0].autoPlay, undefined);
  f.dispose();
  const absent = await fixture({ rootPresent: false });
  absent.change(true);
  assert.equal(absent.mounts.length, 0);
  absent.dispose();
});

test('article CSS hides the monitor at the matching 1300px boundary', async () => {
  const css = await readFile(
    new URL('../packages/theme/src/styles/blog-post.css', import.meta.url),
    'utf8'
  );
  assert.match(
    css,
    /@media \(max-width: 1300px\)\s*\{\s*\.rq-tv\[data-placement='article'\]\s*\{\s*display: none;/
  );
});
