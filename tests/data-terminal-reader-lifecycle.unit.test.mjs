import test from 'node:test';
import assert from 'node:assert/strict';
import { DomNode } from './fixtures/native-dom.mjs';
import { mountReader } from '../packages/theme/src/scripts/data-terminal/reader-runtime.js';

function mount(t) {
  const controller = new globalThis.AbortController();
  const frame = new DomNode('iframe');
  const ready = Promise.withResolvers();
  const progress = {
    reset() {},
    rendering() {},
    ready: async () => true,
    dispose() {},
    failed() {
      ready.reject(new Error('unexpected failure'));
    },
  };
  t.after(() => controller.abort());
  mountReader({
    frame,
    record: {
      title: 'Sample',
      recordId: 'A',
      reader: 'text',
      sourceUrl: 'https://example.invalid/',
    },
    signal: controller.signal,
    progress,
    onReady: ready.resolve,
  });
  const doc = {
    head: new DomNode('head'),
    body: new DomNode('body'),
    documentElement: new DomNode('html'),
    createElement: (tag) => new DomNode(tag, doc),
  };
  doc.documentElement.setAttribute(
    'data-dl-reader',
    frame.srcdoc.match(/data-dl-reader="(\d+)"/)[1]
  );
  frame.contentDocument = doc;
  frame.dispatchEvent(new globalThis.Event('load'));
  return { frame, controller, ready: ready.promise, doc };
}

test('text reader displays plain text and clears readiness on teardown', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new globalThis.Response('<i>literal</i>'));
  const { frame, doc, ready, controller } = mount(t);
  await ready;
  assert.match(doc.body.textContent, /<i>literal<\/i>/);
  assert.equal(frame.dataset.readerReady, '1');
  assert.equal(frame.dataset.readerScale, '1');
  controller.abort();
  assert.equal(frame.dataset.readerReady, undefined);
  assert.equal(frame.dataset.readerScale, undefined);
});

test('disposed text reader aborts pending fetch and ignores late content', async (t) => {
  const deferred = Promise.withResolvers();
  const request = t.mock.method(globalThis, 'fetch', () => deferred.promise);
  const { frame, doc, controller } = mount(t);
  const options = request.mock.calls[0].arguments[1];
  assert.equal(options.credentials, 'omit');
  assert.equal(options.referrerPolicy, 'no-referrer');
  controller.abort();
  assert.equal(options.signal.aborted, true);
  deferred.resolve(new globalThis.Response('late content'));
  await new Promise((resolve) => globalThis.setImmediate(resolve));
  assert.doesNotMatch(doc.body.textContent, /late content/);
  assert.equal(frame.dataset.readerReady, undefined);
});
