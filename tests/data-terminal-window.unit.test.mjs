import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { createSourceWindow } from '../packages/theme/src/scripts/data-terminal/window.js';

test('source window commands close, minimize, open and restore the source while fullscreen keeps the terminal host', async (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    viewer = f.node('section'),
    frame = f.node('iframe');
  const abort = new globalThis.AbortController();
  f.cleanup.push(() => abort.abort());
  let requests = 0;
  f.document.fullscreenEnabled = true;
  root.requestFullscreen = async () => {
    requests++;
    f.document.fullscreenElement = root;
  };
  f.document.exitFullscreen = async () => {
    f.document.fullscreenElement = null;
  };
  const window = createSourceWindow({
    root,
    viewer,
    frame,
    signal: abort.signal,
    render: () => {
      frame.src = 'https://source.test/';
    },
  });
  assert.equal(window.visible, false);
  await window.command('close');
  assert.ok(viewer.hidden);
  assert.equal(frame.src, 'about:blank');
  await window.command('open');
  assert.ok(!viewer.hidden);
  assert.equal(window.visible, true);
  assert.equal(frame.src, 'https://source.test/');
  f.event(f.document, 'keydown', { key: 'Escape' });
  assert.equal(window.visible, false);
  assert.equal(frame.src, 'about:blank');
  await window.command('open');
  await window.command('minimize');
  assert.ok(root.hasAttribute('data-source-minimized'));
  const maximizing = window.command('maximize');
  assert.equal(requests, 1);
  await maximizing;
  assert.equal(f.document.fullscreenElement, root);
  assert.ok(!root.hasAttribute('data-source-minimized'));
  await window.command('restore');
  assert.equal(f.document.fullscreenElement, null);
  assert.ok(!viewer.hidden);
  f.document.fullscreenEnabled = false;
  assert.deepEqual((await window.command('maximize')).lines, ['maximize → F11']);
  window.dispose();
});

test('pending fullscreen activation is released if the page is disposed before it resolves', async (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    abort = new globalThis.AbortController();
  let finish;
  f.document.fullscreenEnabled = true;
  root.requestFullscreen = () =>
    new Promise((resolve) => {
      finish = () => {
        f.document.fullscreenElement = root;
        resolve();
      };
    });
  f.document.exitFullscreen = async () => {
    f.document.fullscreenElement = null;
  };
  const window = createSourceWindow({ root, signal: abort.signal, render() {} });
  const pending = window.command('maximize');
  abort.abort();
  window.dispose();
  finish();
  await pending;
  assert.equal(f.document.fullscreenElement, null);
});
