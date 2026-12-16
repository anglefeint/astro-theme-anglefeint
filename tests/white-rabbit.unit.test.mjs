import { paintDigest } from './fixtures/paint-digest.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { URL } from 'node:url';
import { sampleRabbitSilhouette } from '../packages/theme/src/effects/white-rabbit/rabbit-silhouette.js';
import { fixture } from './fixtures/white-rabbit/harness.mjs';

const source = fs.readFileSync(
  new URL('../packages/theme/src/effects/white-rabbit/white-rabbit.js', import.meta.url),
  'utf8'
);
const expectedPaints = {
  scatter: 'c3617b2ecda7b96d22149bb85df16b301686dd12f26d3045a189c521f7eb3345',
  rain: '45285ad20315259a09961bbd7a1795e08982ef36513554a614033ba666f17c1f',
  rebuild: '59dbce7e48a332d599a138e40cd704a6c79ec940729f28f1e6108b6cbd953831',
  scan: 'bcce77503416183c39db3d156d8fcad05259f5a167603aadea501b249eff79bc',
};
for (const mode of ['scatter', 'rain', 'rebuild', 'scan']) {
  test(`rabbit preserves ${mode} paint commands and random sequence through replay/resize`, () => {
    const rabbit = fixture(source, { mode });
    const frames = [];
    for (let replay = 0; replay < 3; replay++) {
      const start = 100 + replay * 1500;
      if (replay === 1) {
        rabbit.rect.width = 13;
        rabbit.rect.height = 19;
        rabbit.setDpr(1.5);
        rabbit.control.reset();
      }
      if (replay === 2) {
        rabbit.setPath('changed-rabbit');
      }
      rabbit.time(start);
      rabbit.enter();
      for (const elapsed of [0, 16, 34, 70, 105, 350, 551, 700, 899, 950, 1000]) {
        rabbit.step(start + elapsed);
        frames.push([rabbit.snapshot(), rabbit.stats.random]);
      }
      assert.equal(rabbit.frames.size, 0);
      assert.equal(rabbit.element.dataset.decoding, undefined);
      rabbit.leave();
    }
    assert.equal(paintDigest(frames), expectedPaints[mode]);
    rabbit.control.dispose();
  });
}

test('unused rabbits allocate no contexts, sample no geometry and schedule no work', () => {
  const group = Array.from({ length: 9 }, () => fixture(source));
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
  const rabbit = fixture(source);
  for (let i = 0; i < 100; i++) {
    rabbit.time(i * 1200 + 100);
    rabbit.enter();
    rabbit.step(i * 1200 + 140);
    rabbit.step(i * 1200 + 1100);
    rabbit.leave();
  }
  assert.equal(rabbit.stats.contexts, 1);
  assert.equal(rabbit.stats.hits, 56);
  assert.equal(rabbit.stats.paths, 1);
  assert.equal(rabbit.stats.sizes, 2);
  assert.equal(rabbit.stats.random, 10500);
  assert.equal(rabbit.frames.size, 0);
  t.diagnostic(JSON.stringify(rabbit.stats));
  rabbit.control.dispose();
});

test('pause stops frames, resize/DPR reuse shape, changed paths invalidate it, disposal rejects late callbacks', () => {
  const f = fixture(source);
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

for (const options of [{ reduced: true }, { fine: false }]) {
  test(`static preference avoids unused Canvas (${JSON.stringify(options)})`, () => {
    const f = fixture(source, options);
    f.enter();
    f.step(150);
    assert.equal(f.stats.contexts, 0);
    assert.equal(f.frames.size, 0);
    f.control.dispose();
  });
}

test('touch, hidden/zero-size visuals and unsupported Canvas keep SVG without repeated acquisition', () => {
  const touch = fixture(source);
  touch.trigger.emit('pointerenter', { pointerType: 'touch' });
  assert.equal(touch.stats.contexts, 0);
  touch.control.dispose();
  const hidden = fixture(source);
  hidden.document.hidden = true;
  hidden.enter();
  assert.equal(hidden.stats.contexts, 0);
  hidden.control.dispose();
  const zero = fixture(source, { width: 0 });
  zero.enter();
  assert.equal(zero.stats.contexts, 0);
  zero.control.dispose();
  const missing = fixture(source, { available: false });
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
