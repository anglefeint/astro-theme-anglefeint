import { paintDigest } from './fixtures/paint-digest.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import { MATRIX_CHARACTERS } from '../packages/theme/src/effects/matrix-rain/glyphs.js';
import { harness } from './fixtures/matrix-rain/harness.mjs';

const optimized = await readFile(
  new URL('../packages/theme/src/effects/matrix-rain/matrix-rain.js', import.meta.url),
  'utf8'
);

for (const cacheDpr of [1, 1.25, 1.5, 2]) {
  test(`font/cache/clipping lifetimes compose at DPR ${cacheDpr}`, async () => {
    const f = harness(optimized, {
      width: 320,
      height: 180,
      dpr: cacheDpr,
      fine: false,
      sizing: 'viewport',
      fps: 45,
      withFonts: true,
    });
    async function settle() {
      for (let i = 0; i < 8; i++) {
        await Promise.resolve();
      }
    }
    assert.equal(f.cacheStats().fontListeners, 4, 'both independent caches listen to font changes');
    f.control.start();
    await settle();
    await f.flushAtlases();
    assert(f.cacheStats().pixels > 0);
    f.step(1);
    await f.flushAtlases();
    f.step(40);
    const ready = f.cacheStats();
    assert.equal(ready.measurements, new Set(MATRIX_CHARACTERS).size * 3);
    assert(ready.copies > 0, 'exercise ready head atlases together with clipping');
    f.step(40);
    assert.equal(f.cacheStats().measurements, ready.measurements);
    f.fontEvent('loading', 'loading');
    assert.equal(f.cacheStats().pixels, 0, 'release old font rasters immediately');
    const copies = f.cacheStats().copies;
    f.step(80);
    assert.equal(f.cacheStats().copies, copies, 'loading uses native heads');
    assert.equal(
      f.cacheStats().measurements,
      ready.measurements,
      'loading bypasses clipping metrics'
    );
    f.fontEvent('loadingdone', 'loaded');
    await settle();
    await f.flushAtlases();
    f.step(120);
    await f.flushAtlases();
    f.step(160);
    assert.equal(
      f.cacheStats().measurements,
      ready.measurements * 2,
      'font event invalidated ink metrics'
    );
    assert(f.cacheStats().copies > copies, 'new font atlases are usable again');
    f.fontEvent('loading', 'loading');
    f.fontEvent('loadingdone', 'loaded');
    await settle();
    assert(f.cacheStats().idleTasks > 0);
    f.control.dispose();
    f.control.dispose();
    const disposed = f.cacheStats();
    assert.deepEqual(
      {
        listeners: disposed.fontListeners,
        pixels: disposed.pixels,
        tasks: disposed.idleTasks,
        frames: disposed.frames,
      },
      { listeners: 0, pixels: 0, tasks: 0, frames: 0 }
    );
    f.fontEvent('loadingdone', 'loaded');
    await settle();
    await f.flushAtlases();
    f.step(160);
    assert.deepEqual(f.cacheStats(), disposed, 'late font events cannot revive disposed work');
  });
}

test('offscreen clipping preserves visible draw order, randomness and frame subscriptions', (t) => {
  const options = { width: 1440, height: 900, dpr: 2, fine: false, sizing: 'viewport', fps: 45 };
  const before = harness(optimized, options),
    after = harness(optimized, { ...options, clip: true });
  assert.deepEqual(after.snapshot(true), before.snapshot(true));
  before.control.start();
  after.control.start();
  for (let frame = 1; frame <= 600; frame++) {
    if (frame === 301) {
      before.resize();
      after.resize();
    }
    const time = (frame * 1000) / 60;
    before.step(time);
    after.step(time);
    assert.deepEqual(after.snapshot(true), before.snapshot(true));
    assert.deepEqual(after.notifications, before.notifications);
  }
  assert(after.stats.glyphs < before.stats.glyphs * 0.8);
  t.diagnostic(
    JSON.stringify({ beforeTextCalls: before.stats.glyphs, afterTextCalls: after.stats.glyphs })
  );
  before.control.dispose();
  after.control.dispose();
});

const expectedPaints = {
  1440: 'f62ec4ba2759c40d7d264f7631603704edda5de5489caa8b39e770e9f120b86e',
  375: '36761e85121464a4325c37bbbfbd99dca5ca4778a1ed1af2dbff192f1fe7f8ee',
  320: '1774eb075032fae508d32191d3c4d72b96a3de36aa2293abd75bbb59b35219ce',
  1920: 'cf06585b6f12d5c79801364ceea6859756b9f48ff3b72f71c695bfc67e9abd67',
};
for (const options of [
  { width: 1440, height: 900, dpr: 1, fine: true, sizing: 'viewport', fps: 45 },
  { width: 375, height: 812, dpr: 3, fine: false, sizing: 'viewport', fps: 60 },
  { width: 320, height: 180, dpr: 2, fine: true, sizing: 'element', fps: 15 },
  { width: 1920, height: 1080, dpr: 2, fine: true, sizing: 'viewport', fps: NaN },
]) {
  test(`rain retains the unlit reference despite pointer input: ${options.width}px ${options.sizing}, ${options.fps} FPS`, (t) => {
    // Compare the same renderer with and without pointer input.
    const before = harness(optimized, { ...options, fine: false }),
      after = harness(optimized, options);
    const samples = [];
    let frames = 0;
    function both(fn) {
      return [before, after].forEach(fn);
    }
    function compare() {
      const paint = after.snapshot();
      const reference = before.snapshot();
      assert.deepEqual(paint.paints, reference.paints);
      assert.equal(paint.random, reference.random);
      assert.deepEqual(paint.backing, reference.backing);
      if (frames++ % 60 === 0) {
        samples.push(paint);
      }
      assert.deepEqual(after.notifications, before.notifications);
    }
    compare();
    both((run) => {
      run.control.start();
      run.control.resume();
    });
    let now = 0;
    for (let i = 0; i < 480; i++) {
      if (i === 80) {
        both((run) => run.control.pause());
      }
      if (i === 86) {
        both((run) => run.control.resume());
      }
      if (i === 184) {
        both((run) => run.resize());
      }
      if (i === 240) {
        both((run) => run.setFine(false));
      }
      if (i === 260) {
        after.setFine(options.fine);
      }
      if (i === 300) {
        both((run) => run.unsubscribe());
      }
      if (i % 35 < 12) {
        after.pointer(90 + ((i * 37) % options.width), 80 + ((i * 19) % options.height));
      }
      if (i % 35 === 12) {
        both((run) => run.leave());
      }
      now += [16, 17, 33, 80, 250, 5][i % 6];
      both((run) => run.step(now));
      compare();
    }
    assert.equal(after.wakes, 0, 'neither fine nor coarse pointers wake glyphs');
    assert.equal(after.stats.glyphs, before.stats.glyphs);
    assert.equal(paintDigest(samples), expectedPaints[options.width]);
    assert.equal(after.stats.exp, 0);
    assert.ok(after.stats.round < 500);
    assert.ok(after.stats.font <= 1200);
    assert.ok(after.stats.shadowColor <= 400);
    assert.ok(after.stats.shadowBlur < after.stats.glyphs / 4);
    t.diagnostic(JSON.stringify(after.stats));
    both((run) => {
      run.control.dispose();
      run.control.dispose();
      run.pointer(100, 100);
      run.step(now + 1000);
    });
    compare();
  });
}

test('resize bursts commit once on a painted frame and preserve columns on height and DPR changes', () => {
  const f = harness(optimized, {
    width: 320,
    height: 180,
    dpr: 1,
    fine: false,
    sizing: 'viewport',
    fps: 45,
  });
  f.control.start();
  const initial = f.snapshot();
  for (let i = 0; i < 10; i++) {
    f.resize(320, 200 + i, 2);
  }
  f.step(100);
  const first = f.snapshot();
  assert.equal(first.random, initial.random);
  assert.deepEqual(first.backing, [640, 418]);
  assert.equal(first.paints.filter((p) => p[0] === 'transform').length, 1);
  f.resize(320, 209, 2);
  f.step(135);
  const same = f.snapshot();
  assert.ok(!same.paints.some((p) => p[0] === 'transform'));
  for (let i = 0; i < 10; i++) {
    f.resize(400 + i, 240, 1);
  }
  f.step(140);
  assert.deepEqual(f.snapshot(), { ...same, paints: [] });
  f.step(170);
  const changed = f.snapshot();
  assert.deepEqual(changed.backing, [409, 240]);
  assert.equal(changed.paints.filter((p) => p[0] === 'transform').length, 1);
  assert.ok(changed.paints.some((p) => p[0] === 'glyph'));
  f.control.dispose();
});

test('resuming inside a frame subscriber keeps one animation loop', () => {
  const f = harness(optimized, { width: 320, height: 480, dpr: 1, sizing: 'viewport' });
  const detach = f.control.subscribeFrame(() => {
    detach();
    f.control.pause();
    f.control.resume();
  });
  f.control.start();
  f.step(100);
  f.step(140);
  assert.deepEqual(f.notifications, [100, 140]);
  f.control.pause();
  assert.equal(f.cacheStats().frames, 0);
  f.control.dispose();
});
