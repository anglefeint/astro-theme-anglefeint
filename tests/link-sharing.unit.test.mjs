import test from 'node:test';
import assert from 'node:assert/strict';
import { URL } from 'node:url';
import {
  shareLinkOrFallback,
  createShareTargets,
} from '../packages/theme/src/scripts/link-sharing.js';

const data = { title: 'Title', url: 'https://example.org/en/fragments/stable/' };

test('native sharing keeps its receiver and runs synchronously before any promise turn', async () => {
  let called = false;
  const navigator = {
    canShare(value) {
      assert.equal(this, navigator);
      assert.equal(value, data);
      return true;
    },
    share(value) {
      assert.equal(this, navigator);
      assert.equal(value, data);
      called = true;
      return Promise.resolve();
    },
  };
  const result = shareLinkOrFallback(data, {
    navigator,
    fallback: () => assert.fail('native supported'),
  });
  assert.equal(called, true);
  await result;
  delete navigator.canShare;
  called = false;
  await shareLinkOrFallback(data, {
    navigator,
    fallback: () => assert.fail('canShare is optional'),
  });
  assert.equal(called, true);
});

test('unsupported and rejected capability probes delegate to the fallback action', async () => {
  for (const navigator of [
    {},
    { share: () => assert.fail('unsupported'), canShare: () => false },
    {
      share: () => assert.fail('probe failed'),
      canShare: () => {
        throw new Error('Policy');
      },
    },
  ]) {
    let copies = 0;
    assert.equal(
      await shareLinkOrFallback(data, {
        navigator,
        fallback: () => {
          copies++;
          return 'copied';
        },
      }),
      'copied'
    );
    assert.equal(copies, 1);
  }
});

test('native cancellation and errors propagate without silently copying', async () => {
  for (const name of ['AbortError', 'NotAllowedError']) {
    const error = Object.assign(new Error(name), { name });
    await assert.rejects(
      shareLinkOrFallback(data, {
        navigator: { share: () => Promise.reject(error) },
        fallback: () => assert.fail('native failure must not trigger an unrelated copy'),
      }),
      (actual) => actual === error
    );
  }
});

test('platform targets encode titles and exact permalinks without executing markup', () => {
  const data = {
    title: '<script>你好 & #?</script>',
    url: 'https://example.org/zh/fragments/stable/?a=1&b=2#part',
  };
  const labels = { shareX: 'X', shareTelegram: 'Telegram', shareEmail: 'Email' };
  const targets = createShareTargets(data, labels);
  assert.deepEqual(
    targets.map((t) => t.label),
    ['X', 'Telegram', 'Email']
  );
  for (const target of targets.slice(0, 2)) {
    const url = new URL(target.href);
    assert.equal(url.searchParams.get('url'), data.url);
    assert.equal(url.searchParams.get('text'), data.title);
    assert.equal(target.external, true);
  }
  assert.equal(new URL(targets[0].href).origin, 'https://x.com');
  assert.equal(new URL(targets[1].href).origin, 'https://t.me');
  const email = new URL(targets[2].href);
  assert.equal(email.protocol, 'mailto:');
  assert.equal(email.searchParams.get('subject'), data.title);
  assert.equal(email.searchParams.get('body'), data.url);
  assert.equal(targets[2].external, false);
});

test('configured destinations replace defaults and retain the requested order', () => {
  const labels = { shareX: 'X', shareTelegram: 'Telegram', shareEmail: 'Email' };
  assert.deepEqual(
    createShareTargets(data, labels, ['email', 'x']).map((t) => t.label),
    ['Email', 'X']
  );
  assert.deepEqual(
    createShareTargets(data, labels, ['telegram']).map((t) => t.label),
    ['Telegram']
  );
});
