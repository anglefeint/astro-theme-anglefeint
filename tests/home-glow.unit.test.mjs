import test from 'node:test';
import assert from 'node:assert/strict';
import { mountHomeGlow } from '../packages/theme/src/scripts/home-glow.js';

test('pointer glow takes the latest sample once per frame and stops on abort', () => {
  const frames = new Map(),
    writes = [];
  let id = 0;
  const viewport = Object.assign(new globalThis.EventTarget(), {
    innerWidth: 400,
    innerHeight: 600,
    requestAnimationFrame(fn) {
      frames.set(++id, fn);
      return id;
    },
    cancelAnimationFrame(key) {
      frames.delete(key);
    },
  });
  function flush() {
    assert.equal(frames.size, 1);
    const fn = frames.get(id);
    frames.clear();
    fn();
  }
  const glow = {
    classList: new Set(),
    style: {
      set transform(v) {
        writes.push(v);
      },
    },
  };
  const controller = new globalThis.AbortController();
  const move = mountHomeGlow(glow, controller.signal, viewport);
  for (let i = 1; i <= 100; i++) {
    move({ clientX: i, clientY: 200 });
  }
  flush();
  assert.deepEqual(writes, ['translate3d(100px, 200px, 0) scale(' + 225 / 384 + ')']);
  viewport.innerWidth = 600;
  viewport.dispatchEvent(new globalThis.Event('resize'));
  flush();
  assert.equal(
    writes[1],
    'translate3d(100px, 200px, 0) scale(' + (0.45 * Math.hypot(500, 400)) / 384 + ')'
  );
  move({ clientX: 15, clientY: 30 });
  controller.abort();
  assert.equal(frames.size, 0);
});
