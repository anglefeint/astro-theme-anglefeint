import test from 'node:test';
import assert from 'node:assert/strict';
import { mountPointerGlow } from '../packages/theme/src/scripts/blogpost/pointer-glow.js';

function fixture(t) {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const frames = new Map();
  let next = 0;
  globalThis.window = {
    requestAnimationFrame(fn) {
      const id = ++next;
      frames.set(id, fn);
      return id;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
  };
  const target = new globalThis.EventTarget();
  const writes = [];
  const glow = { style: { setProperty: (...args) => writes.push(args) } };
  const dispose = mountPointerGlow(glow, { target });
  t.after(() => {
    dispose();
    if (saved) {
      Object.defineProperty(globalThis, 'window', saved);
    } else {
      delete globalThis.window;
    }
  });
  return {
    target,
    glow,
    frames,
    writes,
    dispose,
    move(x, y) {
      const event = new globalThis.Event('mousemove');
      Object.assign(event, { clientX: x, clientY: y });
      target.dispatchEvent(event);
    },
    flush() {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((fn) => fn());
    },
  };
}

test('pointer samples coalesce to the latest coordinates and mounting the same glow is idempotent', (t) => {
  const f = fixture(t);
  assert.equal(mountPointerGlow(f.glow, { target: f.target }), f.dispose);
  f.move(1, 2);
  f.move(160, 240);
  assert.equal(f.frames.size, 1);
  assert.equal(f.writes.length, 0);
  f.flush();
  assert.deepEqual(f.writes, [
    ['--mouse-x', '160px'],
    ['--mouse-y', '240px'],
  ]);
  f.move(0, 0);
  f.flush();
  assert.deepEqual(f.writes.slice(-2), [
    ['--mouse-x', '0px'],
    ['--mouse-y', '0px'],
  ]);
});

test('disposal cancels pending coordinates and allows a clean remount', (t) => {
  const f = fixture(t);
  f.move(10, 20);
  f.dispose();
  assert.equal(f.frames.size, 0);
  f.move(30, 40);
  f.flush();
  assert.equal(f.writes.length, 0);
  const disposeAgain = mountPointerGlow(f.glow, { target: f.target });
  try {
    f.move(50, 60);
    f.flush();
    assert.deepEqual(f.writes, [
      ['--mouse-x', '50px'],
      ['--mouse-y', '60px'],
    ]);
  } finally {
    disposeAgain();
  }
});
