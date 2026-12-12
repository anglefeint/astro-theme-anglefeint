import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mountReaderFrame } from '../packages/theme/src/scripts/data-terminal/reader-frame.js';
test('reader initialization ignores blank/old documents and mounts its marked document exactly once', () => {
  const abort = new globalThis.AbortController(),
    frame = new globalThis.EventTarget(),
    calls = [];
  mountReaderFrame(frame, { signal: abort.signal, onDocument: (doc) => calls.push(doc) });
  const token = frame.srcdoc.match(/data-dl-reader="([^"]+)"/)[1];
  frame.contentDocument = { documentElement: { getAttribute: () => null } };
  frame.dispatchEvent(new globalThis.Event('load'));
  assert.equal(calls.length, 0);
  frame.contentDocument = { documentElement: { getAttribute: () => 'old-document' } };
  frame.dispatchEvent(new globalThis.Event('load'));
  assert.equal(calls.length, 0);
  const current = { documentElement: { getAttribute: () => token } };
  frame.contentDocument = current;
  frame.dispatchEvent(new globalThis.Event('load'));
  frame.dispatchEvent(new globalThis.Event('load'));
  assert.deepEqual(calls, [current]);
  abort.abort();
});
test('closed reader sessions do not initialize or navigate, and different readers have different document tokens', () => {
  const closed = new globalThis.AbortController();
  closed.abort();
  const unused = new globalThis.EventTarget();
  mountReaderFrame(unused, {
    signal: closed.signal,
    onDocument: () => assert.fail('Closed reader initialized'),
  });
  assert.equal(unused.srcdoc, undefined);
  const a = new globalThis.EventTarget(),
    b = new globalThis.EventTarget(),
    abort = new globalThis.AbortController();
  let count = 0;
  mountReaderFrame(a, { signal: abort.signal, onDocument: () => count++ });
  mountReaderFrame(b, { signal: abort.signal, onDocument: () => count++ });
  assert.notEqual(a.srcdoc, b.srcdoc);
  const token = a.srcdoc.match(/data-dl-reader="([^"]+)"/)[1];
  abort.abort();
  a.contentDocument = { documentElement: { getAttribute: () => token } };
  a.dispatchEvent(new globalThis.Event('load'));
  assert.equal(count, 0);
});
