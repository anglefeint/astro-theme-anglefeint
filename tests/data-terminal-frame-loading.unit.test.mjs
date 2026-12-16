import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchSourceFrame } from '../packages/theme/src/scripts/data-terminal/frame-loading.js';
function fixture() {
  const frame = new globalThis.EventTarget(),
    signal = new globalThis.AbortController();
  let ready = 0,
    failed = 0,
    tick;
  const timers = new Set();
  watchSourceFrame({
    frame,
    signal: signal.signal,
    onReady: () => ready++,
    onFailure: () => failed++,
    schedule(fn, delay) {
      assert.equal(delay, 25000);
      tick = fn;
      timers.add(1);
      return 1;
    },
    unschedule: (id) => timers.delete(id),
  });
  return { frame, signal, timers, counts: () => [ready, failed], timeout: () => tick() };
}
test('blank frame loads keep waiting; a real source load completes once and cancels timeout', () => {
  const f = fixture();
  f.frame.contentDocument = { URL: 'about:blank' };
  f.frame.dispatchEvent(new globalThis.Event('load'));
  assert.deepEqual(f.counts(), [0, 0]);
  assert.equal(f.timers.size, 1);
  f.frame.contentDocument = null;
  f.frame.dispatchEvent(new globalThis.Event('load'));
  f.frame.dispatchEvent(new globalThis.Event('load'));
  f.timeout();
  assert.deepEqual(f.counts(), [1, 0]);
  assert.equal(f.timers.size, 0);
  f.signal.abort();
});
test('timeout and error each stop waiting once; late load cannot falsely finish a failed source', () => {
  for (const fail of ['timeout', 'error']) {
    const f = fixture();
    if (fail === 'timeout') {
      f.timeout();
    } else {
      f.frame.dispatchEvent(new globalThis.Event('error'));
    }
    f.frame.dispatchEvent(new globalThis.Event('load'));
    f.timeout();
    assert.deepEqual(f.counts(), [0, 1]);
    assert.equal(f.timers.size, 0);
    f.signal.abort();
  }
});
test('closing a waiting window cancels its timer without failing or affecting a reopened frame', () => {
  const first = fixture(),
    second = fixture();
  first.signal.abort();
  first.timeout();
  first.frame.dispatchEvent(new globalThis.Event('load'));
  assert.deepEqual(first.counts(), [0, 0]);
  assert.equal(first.timers.size, 0);
  second.frame.dispatchEvent(new globalThis.Event('load'));
  assert.deepEqual(second.counts(), [1, 0]);
  second.signal.abort();
});
