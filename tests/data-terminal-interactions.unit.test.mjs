import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { createExternalConfirmation } from '../packages/theme/src/scripts/data-terminal/confirm.js';
import { mountAtlasZoom } from '../packages/theme/src/scripts/data-terminal/atlas/zoom.js';
import { mountAtlasPan } from '../packages/theme/src/scripts/data-terminal/atlas/pan.js';
import { getDataLabels } from '../packages/theme/src/scripts/data-terminal/labels.js';
import { createDataTerminalSession } from '../packages/theme/src/scripts/data-terminal/session.js';
function event(host, type, props = {}) {
  const value = new globalThis.Event(type, { cancelable: true });
  for (const [key, item] of Object.entries(props)) {
    Object.defineProperty(value, key, { value: item });
  }
  host.dispatchEvent(value);
  return value;
}
test('external confirmation never opens on request/cancel, opens the confirmed URL once and restores focus', (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    prior = f.node('button');
  const abort = new globalThis.AbortController(),
    opened = [];
  prior.focus();
  const confirmation = createExternalConfirmation({
    root,
    labels: getDataLabels('zh'),
    signal: abort.signal,
    open: (url) => opened.push(url),
  });
  confirmation.request('https://example.org/first?x=1');
  const dialog = root.querySelector('dialog');
  assert.match(dialog.textContent, /https:\/\/example.org\/first\?x=1/);
  assert.match(dialog.textContent, /外部浏览器窗口/);
  assert.deepEqual(opened, []);
  event(dialog.querySelectorAll('button')[0], 'click');
  assert.equal(dialog.hasAttribute('open'), false);
  assert.equal(f.document.activeElement, prior);
  confirmation.request('https://example.org/second');
  event(dialog.querySelectorAll('button')[1], 'click');
  event(dialog.querySelectorAll('button')[1], 'click');
  assert.deepEqual(opened, ['https://example.org/second']);
  confirmation.request('https://example.org/third');
  assert.equal(event(dialog, 'cancel').defaultPrevented, true);
  assert.deepEqual(opened, ['https://example.org/second']);
  abort.abort();
  assert.equal(root.querySelector('dialog'), null);
});
test('map drag pans both axes without activating nodes, while clicks and keyboard navigation remain usable', (t) => {
  const f = nativeEnvironment(t),
    viewport = f.node('div'),
    abort = new globalThis.AbortController();
  viewport.scrollLeft = 200;
  viewport.scrollTop = 300;
  let captured;
  viewport.setPointerCapture = (id) => {
    captured = id;
  };
  viewport.hasPointerCapture = (id) => captured === id;
  viewport.releasePointerCapture = () => {
    captured = undefined;
  };
  mountAtlasPan(viewport, { signal: abort.signal, label: 'Drag map' });
  event(viewport, 'pointerdown', { button: 0, pointerId: 1, clientX: 100, clientY: 100 });
  event(viewport, 'pointermove', { pointerId: 1, clientX: 70, clientY: 50 });
  assert.equal(viewport.scrollLeft, 230);
  assert.equal(viewport.scrollTop, 350);
  assert.equal(captured, 1);
  event(viewport, 'pointerup', { pointerId: 1 });
  assert.equal(captured, undefined);
  assert.equal(event(viewport, 'click').defaultPrevented, true);
  event(viewport, 'pointerdown', { button: 0, pointerId: 2, clientX: 100, clientY: 100 });
  event(viewport, 'pointerup', { pointerId: 2 });
  assert.equal(event(viewport, 'click').defaultPrevented, false);
  event(viewport, 'keydown', { key: 'ArrowRight', target: viewport });
  assert.equal(viewport.scrollLeft, 290);
  abort.abort();
  event(viewport, 'pointerdown', { button: 0, pointerId: 3, clientX: 100, clientY: 100 });
  event(viewport, 'pointermove', { pointerId: 3, clientX: 10, clientY: 10 });
  assert.equal(viewport.scrollLeft, 290);
});
test('Tab completion expands commands, paths and IDs and exposes ambiguous candidates without executing them', () => {
  const records = [1, 2].map((n) => ({
    recordId: `AF-00000${n}`,
    category: n === 1 ? 'cryptography' : 'computing',
    title: `Record ${n}`,
    sourceUrl: 'https://example.org',
    tags: [],
    related: [],
  }));
  const session = createDataTerminalSession({
    records,
    labels: {},
    getState: () => ({ category: '', cwd: '/dldata' }),
    onState: () => assert.fail('completion must not navigate'),
  });
  assert.equal(session.complete('rand'), 'random');
  assert.equal(session.complete('v'), 'vi');
  assert.deepEqual(session.completion('vi').candidates, ['vi', 'view', 'vim']);
  assert.equal(session.complete('cd cry'), 'cd cryptography/');
  assert.equal(session.complete('cd /dldata/comp'), 'cd /dldata/computing/');
  assert.equal(session.complete('open af-000001'), 'open AF-000001');
  assert.equal(session.completion('open AF-').candidates.length, 2);
  assert.equal(
    session.complete('cat /dldata/cryptography/AF-'),
    'cat /dldata/cryptography/AF-000001.url'
  );
  assert.equal(session.complete('search quantum'), 'search quantum');
  assert.equal(session.complete('download AF-'), 'download AF-');
});

test('map zoom buttons scale scroll bounds, preserve the centre and fit the whole map', (t) => {
  const f = nativeEnvironment(t),
    viewport = f.node('div'),
    space = f.node('div'),
    canvas = f.node('div'),
    controls = f.node('div');
  const abort = new globalThis.AbortController();
  space.className = 'dt-atlas-zoom-space';
  canvas.className = 'dt-atlas-network';
  canvas.dataset.mapHeight = '600';
  viewport.clientWidth = 480;
  viewport.clientHeight = 300;
  viewport.scrollLeft = 0;
  viewport.scrollTop = 0;
  space.append(canvas);
  viewport.append(space);
  mountAtlasZoom(viewport, { controls, labels: getDataLabels('en'), signal: abort.signal });
  const [minus, reset, plus, fit] = controls.querySelectorAll('button');
  event(plus, 'click');
  assert.equal(reset.textContent, '125%');
  assert.equal(space.style.width, '1200px');
  assert.equal(space.style.height, '750px');
  assert.equal(viewport.scrollLeft, 60);
  assert.equal(viewport.scrollTop, 37.5);
  event(fit, 'click');
  assert.equal(reset.textContent, '50%');
  assert.equal(space.style.width, '480px');
  assert.equal(space.style.height, '300px');
  assert.equal(viewport.scrollLeft, 0);
  assert.equal(viewport.scrollTop, 0);
  event(reset, 'click');
  assert.equal(canvas.style.transform, 'scale(1)');
  for (let i = 0; i < 30; i++) {
    event(plus, 'click');
  }
  assert.equal(reset.textContent, '200%');
  assert.equal(plus.disabled, true);
  for (let i = 0; i < 40; i++) {
    event(minus, 'click');
  }
  assert.equal(reset.textContent, '5%');
  assert.equal(minus.disabled, true);
  abort.abort();
  event(reset, 'click');
  assert.equal(reset.textContent, '5%');
});
