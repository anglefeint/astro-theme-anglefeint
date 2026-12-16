import assert from 'node:assert/strict';
import test from 'node:test';
import { URL } from 'node:url';
import { setImmediate } from 'node:timers/promises';
import { createJiti } from 'jiti';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
const { initFragmentLinks } = await createJiti(import.meta.url).import(
  '../packages/theme/src/scripts/fragment-links.js'
);
function fixture(t, suffix) {
  const f = nativeEnvironment(t);
  const root = f.node('main'),
    status = f.node('span'),
    card = f.node('article');
  Object.assign(root.dataset, {
    fragmentRoot: '/en/fragments/',
    fragmentIndex: '/index.json',
    fragmentPage: '1',
    fragmentLinkLabels: JSON.stringify({ missing: 'missing', indexError: 'invalid' }),
  });
  f.document.querySelector = () => root;
  root.querySelector = (selector) => {
    if (selector === '[data-fragment-link-status]') {
      return status;
    }
    if (selector.includes('Local001')) {
      return card;
    }
  };
  status.scrollIntoView = () => {};
  card.scrollIntoView = () => {};
  const location = new URL('https://example.invalid/en/fragments/' + suffix);
  const jumps = [];
  location.replace = (url) => jumps.push(url);
  f.window.location = location;
  f.window.history = {
    replaceState(_state, _title, url) {
      location.href = url.href;
    },
  };
  const requests = [];
  t.mock.method(globalThis, 'fetch', (_url, { signal }) => {
    const deferred = Promise.withResolvers();
    requests.push({
      signal,
      respond(pages) {
        deferred.resolve({ ok: true, json: async () => ({ version: 1, totalPages: 3, pages }) });
      },
    });
    return deferred.promise;
  });
  f.cleanup.push(initFragmentLinks());
  return { ...f, status, card, requests, jumps, location };
}
test('one index request follows only the latest hash and preserves the query', async (t) => {
  const f = fixture(t, '?a=1#Other001');
  f.location.hash = 'Other002';
  f.event(f.window, 'hashchange');
  assert.equal(f.requests.length, 1);
  f.requests[0].respond({ Other001: 2, Other002: 3 });
  await setImmediate();
  assert.deepEqual(f.jumps, [
    'https://example.invalid/en/fragments/3/?a=1&_fragment_jump=Other002#Other002',
  ]);
  assert.equal(f.timers.size, 0);
});
test('arrival guard is consumed without a redirect loop', (t) => {
  const f = fixture(t, '?a=1&_fragment_jump=Other001#Other001');
  assert.equal(f.location.search, '?a=1');
  assert.equal(f.status.textContent, 'invalid');
  assert.equal(f.requests.length, 0);
});
test('remount aborts pending work and focuses a local card despite a late reply', async (t) => {
  const f = fixture(t, '#Other001');
  f.location.hash = 'Local001';
  f.cleanup.push(initFragmentLinks());
  assert.equal(f.requests[0].signal.aborted, true);
  f.requests[0].respond({ Other001: 2 });
  await setImmediate();
  assert.equal(f.document.activeElement, f.card);
  assert.deepEqual(f.jumps, []);
});
