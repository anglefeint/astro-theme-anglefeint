import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { mountRedQueen } from '../packages/theme/src/effects/red-queen/red-queen.js';
function setup(t, options = {}) {
  const f = nativeEnvironment(t),
    root = f.node('aside'),
    stage = f.node('div'),
    toggle = f.node('button');
  stage.className = 'rq-tv-stage';
  toggle.className = 'rq-tv-toggle';
  stage.setAttribute('data-rq-src', '/one.mp4');
  stage.setAttribute('data-rq-src2', '/two.mp4');
  root.append(stage, toggle);
  const dispose = mountRedQueen(root, options);
  f.cleanup.push(dispose);
  return { ...f, root, stage, toggle, dispose };
}
const settle = () => Promise.resolve();
test('reduced motion and idle mount create no native media, requests or timers', (t) => {
  const f = setup(t, { reducedMotion: true, autoPlay: true });
  assert.ok(f.root.hidden);
  assert.equal(f.stage.children.length, 0);
  assert.equal(f.timers.size, 0);
  f.dispose();
  assert.equal(f.root.hidden, false);
});
test('native video playback retains warmup, playlist holds and final collapse without frame timers', async (t) => {
  const f = setup(t);
  f.event(f.toggle, 'click');
  let video = f.stage.querySelector('video');
  assert.equal(video.src, '/one.mp4');
  assert.ok(video.muted && video.playsInline);
  assert.equal(f.frames.size, 0);
  f.event(video, 'loadeddata');
  f.timer(1000);
  await settle();
  assert.equal(video.playCount, 1);
  assert.equal(f.toggle.getAttribute('aria-expanded'), 'true');
  f.event(video, 'ended');
  f.timer(360);
  assert.equal(video.src, '');
  video = f.stage.querySelector('video');
  assert.equal(video.src, '/two.mp4');
  f.event(video, 'loadeddata');
  f.timer(0);
  await settle();
  f.event(video, 'ended');
  f.timer(500);
  f.timer(260);
  assert.ok(f.root.classList.contains('rq-tv-collapsed'));
  assert.equal(f.stage.children.length, 0);
  assert.equal(f.timers.size, 0);
});
test('visibility pauses native playback; replay and disposal reject stale load/error events', async (t) => {
  const f = setup(t);
  f.event(f.toggle, 'click');
  const old = f.stage.querySelector('video');
  f.event(old, 'loadeddata');
  f.timer(1000);
  await settle();
  f.document.hidden = true;
  f.event(f.document, 'visibilitychange');
  assert.ok(old.paused);
  f.document.hidden = false;
  f.event(f.document, 'visibilitychange');
  await settle();
  assert.equal(old.playCount, 2);
  f.event(f.toggle, 'click');
  const current = f.stage.querySelector('video');
  assert.notEqual(old, current);
  f.event(old, 'error');
  assert.equal(f.stage.querySelector('video'), current);
  f.dispose();
  f.event(current, 'loadeddata');
  assert.equal(f.stage.children.length, 0);
  assert.equal(f.timers.size, 0);
  assert.equal(current.src, '');
});
test('autoplay waits for ready document and errors return an enabled replay button', (t) => {
  const f = setup(t, { autoPlay: true });
  assert.equal(f.stage.children.length, 0);
  f.timer(2000);
  const video = f.stage.querySelector('video');
  f.event(video, 'error');
  assert.equal(f.toggle.disabled, false);
  assert.ok(f.root.classList.contains('rq-tv-collapsed'));
});
