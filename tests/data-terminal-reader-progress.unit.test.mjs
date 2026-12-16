import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createReaderProgress } from '../packages/theme/src/scripts/data-terminal/reader-progress.js';
function fixture(reducedMotion = false, minimumDuration = 1000) {
  let time = 0,
    serial = 0;
  const scheduled = new Map();
  const meter = { value: 100, max: 1, hidden: false };
  const detail = { textContent: 'Previous file · 100%' };
  const activity = { hidden: false };
  const progress = createReaderProgress({
    meter,
    detail,
    activity,
    reducedMotion,
    minimumDuration,
    now: () => time,
    request: (fn) => {
      scheduled.set(++serial, fn);
      return serial;
    },
    cancel: (id) => scheduled.delete(id),
  });
  function advance(ms) {
    const end = time + ms;
    while (time < end) {
      time = Math.min(end, time + 10);
      const callbacks = [...scheduled.values()];
      scheduled.clear();
      callbacks.forEach((fn) => fn());
    }
  }
  return { meter, detail, activity, progress, advance, scheduled };
}
test('a cached document completes its sweep at one second before revealing content', async () => {
  const f = fixture();
  f.progress.reset();
  assert.equal(f.meter.value, 0);
  assert.equal(f.detail.textContent, '');
  f.progress.receive(4096, 4096);
  f.advance(300);
  assert.ok(f.meter.value > 0 && f.meter.value < 40);
  f.progress.rendering();
  let ready = false;
  const done = f.progress.ready().then((result) => {
    ready = result;
  });
  f.advance(690);
  await Promise.resolve();
  assert.equal(ready, false);
  assert.ok(f.meter.value > 90 && f.meter.value < 100);
  f.advance(10);
  assert.equal(f.meter.value, 100);
  await Promise.resolve();
  assert.equal(ready, false);
  f.advance(80);
  await done;
  assert.equal(ready, true);
  assert.equal(f.meter.value, 100);
  assert.equal(f.scheduled.size, 0);
});
test('slow transfers follow real progress, reserve completion for rendering and only need a short finish', async () => {
  const f = fixture();
  f.progress.reset();
  f.progress.receive(2048, 4096);
  f.advance(2000);
  assert.ok(f.meter.value > 44 && f.meter.value <= 45);
  assert.equal(f.detail.textContent, '2 KiB / 4 KiB');
  f.progress.receive(4096, 4096);
  f.advance(3000);
  assert.ok(f.meter.value < 100);
  f.progress.rendering();
  const done = f.progress.ready();
  f.advance(260);
  assert.equal(await done, true);
  assert.equal(f.meter.value, 100);
  assert.equal(f.progress.receive(0, 4096), undefined);
});
test('unknown totals show bytes/activity; independent windows do not share animation', () => {
  const a = fixture(),
    b = fixture();
  a.progress.reset();
  b.progress.reset();
  a.progress.receive(2048, 4096);
  b.progress.receive(4096, 0);
  a.advance(1000);
  b.advance(1000);
  assert.ok(a.meter.value > 40);
  assert.ok(b.meter.value > 0 && b.meter.value < 100);
  assert.equal(b.activity.hidden, false);
  assert.equal(b.detail.textContent, '4 KiB');
  b.progress.reset();
  assert.ok(a.meter.value > 40);
});
test('retry, failure and close cancel a pending reveal and clear old animation callbacks', async () => {
  for (const action of ['reset', 'failed', 'dispose', 'rendering']) {
    const f = fixture();
    f.progress.reset();
    const done = f.progress.ready();
    f.advance(100);
    f.progress[action]();
    assert.equal(await done, false);
    f.advance(2000);
    assert.ok(f.meter.value < 100);
    if (action === 'failed') {
      assert.equal(f.meter.value, 0);
    }
    if (action === 'reset') {
      assert.ok(f.meter.value > 0);
    }
    assert.equal(f.progress.receive(4096, 4096), action === 'reset' ? 'processing' : undefined);
  }
});

test('reduced motion keeps the minimum completion time without interpolating the sweep', async () => {
  const f = fixture(true);
  f.progress.reset();
  const done = f.progress.ready();
  f.advance(990);
  assert.equal(f.meter.value, 0);
  f.advance(10);
  assert.equal(f.meter.value, 100);
  f.advance(80);
  assert.equal(await done, true);
});

test('waiting for headers, scanning images and processing all advance before any byte callback', () => {
  const f = fixture();
  f.progress.reset();
  f.advance(500);
  const first = f.meter.value;
  assert.ok(first > 0);
  f.advance(3500);
  assert.ok(f.meter.value > first && f.meter.value < 90);
  const beforeRender = f.meter.value;
  f.progress.rendering();
  f.advance(1000);
  assert.ok(f.meter.value > beforeRender);
  f.advance(20000);
  assert.ok(f.meter.value < 100);
  f.progress.dispose();
  assert.equal(f.scheduled.size, 0);
});

test('a previously loaded source uses a half-second transition and still waits for actual readiness', async () => {
  const f = fixture(false, 500);
  f.progress.reset();
  f.advance(100);
  const done = f.progress.ready();
  f.advance(390);
  assert.ok(f.meter.value < 100);
  f.advance(10);
  assert.equal(f.meter.value, 100);
  f.advance(80);
  assert.equal(await done, true);
  f.progress.reset();
  f.advance(5000);
  assert.ok(f.meter.value < 100);
  const slowDone = f.progress.ready();
  f.advance(260);
  assert.equal(await slowDone, true);
});
