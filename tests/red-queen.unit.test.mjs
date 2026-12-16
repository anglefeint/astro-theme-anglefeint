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
  const {
    readyState = 'complete',
    source = '/one.mp4',
    secondarySource = '/two.mp4',
    ...playerOptions
  } = options;
  stage.setAttribute('data-rq-src', source);
  stage.setAttribute('data-rq-src2', secondarySource);
  root.append(stage, toggle);
  f.document.readyState = readyState;
  const dispose = mountRedQueen(root, playerOptions);
  f.cleanup.push(dispose);
  return { ...f, root, stage, toggle, dispose };
}
function settle() {
  return Promise.resolve();
}
test('reduced motion and idle mount create no native media, requests or timers', (t) => {
  const f = setup(t, { reducedMotion: true, autoPlay: true });
  assert.ok(f.root.hidden);
  assert.equal(f.stage.children.length, 0);
  assert.equal(f.timers.size, 0);
  f.dispose();
  assert.equal(f.root.hidden, false);
});
test('native video playback starts at first-frame readiness and retains playlist holds and final collapse without frame timers', async (t) => {
  const f = setup(t);
  f.event(f.toggle, 'click');
  let video = f.stage.querySelector('video');
  assert.equal(video.src, '/one.mp4');
  assert.ok(video.muted && video.playsInline);
  assert.equal(f.frames.size, 0);
  f.event(video, 'loadeddata');
  assert.equal(video.playCount, 1, 'play immediately without a warmup timer');
  assert.equal(f.stage.querySelector('.rq-tv-boot'), null);
  await settle();
  assert.equal(video.playCount, 1);
  assert.equal(f.toggle.getAttribute('aria-expanded'), 'true');
  f.event(video, 'ended');
  f.timer(360);
  assert.equal(video.src, '');
  video = f.stage.querySelector('video');
  assert.equal(video.src, '/two.mp4');
  f.event(video, 'loadeddata');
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
test('autoplay is scheduled before document load and errors return an enabled replay button', (t) => {
  const f = setup(t, { autoPlay: true, readyState: 'loading' });
  assert.equal(f.stage.children.length, 0);
  f.timer(2000);
  const video = f.stage.querySelector('video');
  f.event(video, 'error');
  assert.equal(f.toggle.disabled, false);
  assert.ok(f.root.classList.contains('rq-tv-collapsed'));
});

test('first frame becoming ready in background waits for visibility and cancels loading timeout', (t) => {
  const f = setup(t);
  f.event(f.toggle, 'click');
  const video = f.stage.querySelector('video');
  f.document.hidden = true;
  f.event(f.document, 'visibilitychange');
  f.event(video, 'loadeddata');
  assert.equal(video.playCount, 0);
  assert.equal(f.timers.size, 0, 'a ready source must not keep a failure timeout');
  f.document.hidden = false;
  f.event(f.document, 'visibilitychange');
  assert.equal(video.playCount, 1);
  assert.equal(f.root.classList.contains('rq-tv-collapsed'), false);
});

test('manual replay cancels scheduled autoplay; pending readiness is inert after disposal', (t) => {
  const f = setup(t, { autoPlay: true, readyState: 'loading' });
  f.event(f.toggle, 'click');
  assert.ok([...f.timers.values()].every((timer) => timer.delay !== 2000));
  const video = f.stage.querySelector('video');
  f.document.hidden = true;
  f.event(video, 'loadeddata');
  f.dispose();
  f.document.hidden = false;
  f.event(f.document, 'visibilitychange');
  assert.equal(video.playCount, 0);
  assert.equal(f.timers.size, 0);
});

test('combined source uses one native video with no playlist swap, then the final hold/collapse', (t) => {
  const f = setup(t, { source: '/combined.mp4', secondarySource: '' });
  f.event(f.toggle, 'click');
  const video = f.stage.querySelector('video');
  f.event(video, 'loadeddata');
  assert.equal(video.src, '/combined.mp4');
  assert.equal(video.playCount, 1);
  assert.equal(f.stage.querySelector('video'), video);
  f.event(video, 'ended');
  assert.equal(f.stage.querySelector('video'), video, 'retain last frame during final hold');
  f.timer(500);
  f.timer(260);
  assert.equal(f.stage.children.length, 0);
  assert.equal(f.timers.size, 0);
  assert.equal(video.src, '');
});

function pendingResume(f) {
  f.event(f.toggle, 'click');
  const video = f.stage.querySelector('video');
  f.event(video, 'loadeddata');
  f.document.hidden = true;
  f.event(f.document, 'visibilitychange');
  const request = Promise.withResolvers();
  video.play = () => request.promise;
  f.document.hidden = false;
  f.event(f.document, 'visibilitychange');
  return request;
}

test('a rejected resume cannot stop a replacement video', async (t) => {
  const f = setup(t);
  const request = pendingResume(f);
  f.event(f.toggle, 'click');
  const replacement = f.stage.querySelector('video');
  f.event(replacement, 'loadeddata');
  request.reject(new Error('old resume interrupted'));
  await settle();
  assert.equal(f.toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(f.stage.querySelector('video'), replacement);
  assert.equal(replacement.paused, false);
});

test('a rejected resume of the current video leaves replay available', async (t) => {
  const f = setup(t);
  const request = pendingResume(f);
  request.reject(new Error('resume failed'));
  await settle();
  assert.equal(f.stage.children.length, 0);
  assert.equal(f.toggle.disabled, false);
  assert.equal(f.toggle.getAttribute('aria-expanded'), 'false');
});
