import test from 'node:test';
import assert from 'node:assert/strict';
import { URL } from 'node:url';
import {
  shareLinkOrFallback,
  createShareTargets,
} from '../packages/theme/src/scripts/link-sharing.js';

const data = { title: 'Title', url: 'https://example.org/en/fragments/stable/' };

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
    url: 'https://example.org/zh-hant/fragments/stable/?a=1&b=2#part',
  };
  const labels = { shareX: 'X', shareTelegram: 'Telegram', shareEmail: 'Email' };
  const targets = createShareTargets(data, labels, ['x', 'telegram', 'email']);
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
