import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { sourceWindowTemplate } from './fixtures/data-source-window.mjs';
import { createSourceTabs } from '../packages/theme/src/scripts/data-terminal/tabs.js';

test('each source keeps a visible independent window, frame, position and minimize state', async (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    bar = f.node('div'),
    abort = new globalThis.AbortController();
  const records = [1, 2].map((n) => ({
    recordId: `AF-00000${n}`,
    title: `Source ${n}`,
    sourceUrl: `https://source.test/${n}`,
  }));
  let empty = 0;
  const tabs = createSourceTabs({
    root,
    bar,
    template: sourceWindowTemplate(f),
    signal: abort.signal,
    labels: { closeTab: 'Close' },
    onActivate: (id) => tabs.open(records.find((r) => r.recordId === id)),
    onEmpty: () => empty++,
  });
  f.cleanup.push(() => {
    tabs.dispose();
    abort.abort();
  });
  assert.equal(root.children.length, 0);
  assert.equal(tabs.open({ ...records[0], openMode: 'external' }), undefined);
  assert.equal(tabs.size, 0);
  assert.equal(root.children.length, 0);
  const first = tabs.open(records[0]),
    second = tabs.open(records[1]);
  const firstWindow = tabs.getWindow(records[0].recordId),
    secondWindow = tabs.getWindow(records[1].recordId);
  assert.notEqual(firstWindow, secondWindow);
  assert.ok(!firstWindow.hasAttribute('data-positioned'));
  assert.equal(firstWindow.style.getPropertyValue('--dt-window-x'), '');
  assert.equal(secondWindow.style.getPropertyValue('--dt-window-x'), '244px');
  assert.ok(firstWindow.open && secondWindow.open);
  assert.ok(!firstWindow.hidden && !secondWindow.hidden);
  assert.equal(first.src, records[0].sourceUrl);
  const handle = firstWindow.querySelector('[data-source-drag]');
  const neighbourX = secondWindow.style.getPropertyValue('--dt-window-x');
  f.event(handle, 'pointerdown', { button: 0, pointerId: 1, clientX: 200, clientY: 100 });
  f.event(handle, 'pointermove', { pointerId: 1, clientX: 300, clientY: 200 });
  f.event(handle, 'pointerup');
  assert.equal(firstWindow.style.getPropertyValue('--dt-window-x'), '300px');
  assert.equal(secondWindow.style.getPropertyValue('--dt-window-x'), neighbourX);
  let writes = 0;
  const original = first.setAttribute.bind(first);
  first.setAttribute = (key, value) => {
    if (key === 'src') writes++;
    original(key, value);
  };
  tabs.open(records[0]);
  assert.equal(writes, 0);
  assert.equal(tabs.size, 2);
  assert.equal(firstWindow.style.getPropertyValue('--dt-window-x'), '300px');
  assert.ok(
    Number(firstWindow.style.getPropertyValue('z-index')) >
      Number(secondWindow.style.getPropertyValue('z-index'))
  );
  assert.ok(!secondWindow.hidden);
  await tabs.command('minimize', records[0].recordId);
  assert.ok(firstWindow.hasAttribute('data-source-minimized'));
  assert.ok(!secondWindow.hasAttribute('data-source-minimized'));
  tabs.open(records[0]);
  assert.ok(!firstWindow.hasAttribute('data-source-minimized'));
  assert.equal(first.src, records[0].sourceUrl);
  tabs.close(records[0].recordId);
  assert.equal(first.src, 'about:blank');
  assert.equal(writes, 1);
  assert.equal(second.src, records[1].sourceUrl);
  assert.ok(!secondWindow.hidden);
  assert.equal(tabs.activeFrame, second);
  tabs.open(records[0]);
  const reopened = tabs.getWindow(records[0].recordId);
  assert.notEqual(reopened, firstWindow);
  assert.equal(reopened.style.getPropertyValue('--dt-window-x'), '288px');
  tabs.close(records[0].recordId);
  tabs.close(records[1].recordId);
  assert.equal(empty, 1);
  assert.equal(second.src, 'about:blank');
  assert.equal(root.children.length, 0);
  assert.ok(bar.hidden);
});

test('header controls raise windows and keyboard deletion releases only the selected window', (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    bar = f.node('div'),
    abort = new globalThis.AbortController();
  const records = ['A', 'B'].map((id) => ({
    recordId: id,
    title: id,
    sourceUrl: `https://source.test/${id}`,
  }));
  const tabs = createSourceTabs({
    root,
    bar,
    template: sourceWindowTemplate(f),
    signal: abort.signal,
    labels: { closeTab: 'Close' },
    onActivate: (id) => tabs.open(records.find((r) => r.recordId === id)),
  });
  f.cleanup.push(() => {
    tabs.dispose();
    abort.abort();
  });
  records.forEach((r) => tabs.open(r));
  const button = bar.children[1].children[0];
  button.closest = (selector) => (selector === '[data-source-tab]' ? button : null);
  const event = new globalThis.Event('keydown', { cancelable: true });
  Object.defineProperties(event, { target: { value: button }, key: { value: 'ArrowLeft' } });
  bar.dispatchEvent(event);
  assert.equal(tabs.activeId, 'A');
  assert.equal(bar.children[0].children[0].getAttribute('aria-pressed'), 'true');
  assert.ok(tabs.getWindow('B').open);
  const remove = new globalThis.Event('keydown', { cancelable: true });
  Object.defineProperties(remove, { target: { value: button }, key: { value: 'Delete' } });
  bar.dispatchEvent(remove);
  assert.equal(tabs.size, 1);
  assert.equal(tabs.activeId, 'A');
});

test('cascade resets after the last window closes, while partial closes and existing-window activation do not advance/reset it', (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    bar = f.node('div'),
    abort = new globalThis.AbortController();
  const records = ['A', 'B', 'C'].map((id) => ({
    recordId: id,
    title: id,
    sourceUrl: `https://source.test/${id}`,
  }));
  const tabs = createSourceTabs({
    root,
    bar,
    template: sourceWindowTemplate(f),
    signal: abort.signal,
    labels: { closeTab: 'Close' },
    onActivate: (id) => tabs.open(records.find((r) => r.recordId === id)),
  });
  f.cleanup.push(() => {
    tabs.dispose();
    abort.abort();
  });
  const x = (id) => tabs.getWindow(id).style.getPropertyValue('--dt-window-x');
  tabs.open(records[0]);
  assert.equal(x('A'), '');
  tabs.open(records[1]);
  assert.equal(x('B'), '244px');
  tabs.open(records[1]);
  tabs.open(records[2]);
  assert.equal(x('C'), '288px');
  tabs.hideAll();
  tabs.open(records[2]);
  assert.equal(x('C'), '288px');
  tabs.close('A');
  tabs.close('B');
  tabs.open(records[0]);
  assert.equal(x('A'), '332px');
  tabs.close('A');
  tabs.close('C');
  assert.equal(tabs.size, 0);
  tabs.open(records[1]);
  assert.equal(x('B'), '');
  assert.ok(!tabs.getWindow('B').hasAttribute('data-positioned'));
  tabs.open(records[0]);
  assert.equal(x('A'), '244px');
});

test('PDF windows use native viewing and keep the original source link', (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    abort = new globalThis.AbortController();
  const template = sourceWindowTemplate(f);
  const createViewer = () => {
    const viewer = template.content.firstElementChild.cloneNode(true);
    viewer.querySelector('[data-source-frame]').setAttribute('sandbox', 'allow-scripts');
    return viewer;
  };
  const tabs = createSourceTabs({
    root,
    template,
    createViewer,
    signal: abort.signal,
    labels: { closeTab: 'Close' },
    onActivate() {},
  });
  f.cleanup.push(() => {
    tabs.dispose();
    abort.abort();
  });
  const record = {
    recordId: 'AF-000001',
    title: 'Paper',
    sourceUrl: 'https://publisher.test/work',
    previewUrl: 'https://university.test/work.pdf',
    previewFormat: 'pdf',
    openMode: 'iframe',
  };
  const pdf = tabs.open(record);
  assert.equal(pdf.hasAttribute('sandbox'), false);
  assert.equal(pdf.src, record.previewUrl);
  assert.equal(
    tabs.getWindow(record.recordId).querySelector('[data-reader-source]').href,
    record.sourceUrl
  );
  const html = tabs.open({
    recordId: 'AF-000002',
    title: 'HTML',
    sourceUrl: 'https://library.test/read',
  });
  assert.equal(html.getAttribute('sandbox'), 'allow-scripts');
});
