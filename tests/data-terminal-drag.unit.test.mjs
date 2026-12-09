import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { createWindowDrag } from '../packages/theme/src/scripts/data-terminal/drag.js';

test('title dragging captures across iframe boundaries, clamps below the header and survives resize', (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    viewer = f.node('dialog'),
    handle = f.node('div');
  const abort = new globalThis.AbortController();
  f.cleanup.push(() => abort.abort());
  f.window.innerWidth = 1000;
  f.window.innerHeight = 700;
  viewer.getBoundingClientRect = () => ({ left: 200, top: 150, width: 400, height: 300 });
  let captured;
  handle.setPointerCapture = (id) => {
    captured = id;
  };
  handle.hasPointerCapture = (id) => captured === id;
  handle.releasePointerCapture = () => {
    captured = undefined;
  };
  const drag = createWindowDrag({
    root,
    viewer,
    handle,
    viewport: f.window,
    topBoundary: () => 50,
    signal: abort.signal,
  });
  f.event(handle, 'pointerdown', { button: 0, pointerId: 7, clientX: 220, clientY: 160 });
  assert.equal(captured, 7);
  assert.ok(viewer.hasAttribute('data-dragging'));
  f.event(handle, 'pointermove', { pointerId: 7, clientX: 2000, clientY: -1000 });
  assert.equal(viewer.style.getPropertyValue('--dt-window-x'), '592px');
  assert.equal(viewer.style.getPropertyValue('--dt-window-y'), '58px');
  f.event(handle, 'pointerup');
  assert.equal(captured, undefined);
  assert.ok(!viewer.hasAttribute('data-dragging'));
  f.window.innerWidth = 700;
  f.event(f.window, 'resize');
  assert.equal(viewer.style.getPropertyValue('--dt-window-x'), '292px');
  root.setAttribute('data-source-minimized', '');
  f.event(handle, 'pointerdown', { button: 0, pointerId: 8, clientX: 5, clientY: 5 });
  assert.equal(captured, undefined);
  root.removeAttribute('data-source-minimized');
  f.event(handle, 'keydown', { key: 'ArrowRight' });
  assert.equal(viewer.style.getPropertyValue('--dt-window-x'), '210px');
  f.event(handle, 'pointerdown', { button: 0, pointerId: 9, clientX: 220, clientY: 160 });
  abort.abort();
  assert.equal(captured, undefined);
  drag.dispose();
  assert.ok(!viewer.hasAttribute('data-positioned'));
  assert.equal(viewer.style.getPropertyValue('--dt-window-x'), '');
});
