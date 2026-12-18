import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyRelease } from '../scripts/verify-release.mjs';
const metadata = {
  name: '@anglefeint/astro-theme',
  version: '0.32.0',
  gitHead: 'a'.repeat(40),
  dist: { integrity: 'sha512-YWJj', shasum: 'b'.repeat(40) },
};
function fixture({ pack = {}, meta = {} } = {}) {
  const calls = [];
  return {
    calls,
    capture: async (args) => {
      calls.push(args);
      if (args[0] === 'view' && args[2] === 'version') {
        return JSON.stringify(metadata.version);
      }
      if (args[0] === 'view') {
        return JSON.stringify({ ...metadata, ...meta });
      }
      assert.equal(args[0], 'pack');
      return JSON.stringify([
        { name: metadata.name, version: metadata.version, ...metadata.dist, ...pack },
      ]);
    },
  };
}
const options = {
  version: metadata.version,
  tag: 'latest',
  source: metadata.gitHead,
  integrity: metadata.dist.integrity,
  shasum: metadata.dist.shasum,
};

test('read-only recovery verifies tag, source and exact tarball without installing/publishing', async () => {
  const { calls, capture } = fixture();
  await verifyRelease(options, { capture, destination: 'fixture', log: () => {} });
  assert.deepEqual(
    calls.map((args) => args[0]),
    ['view', 'view', 'pack']
  );
  assert.ok(calls[2].includes('--ignore-scripts'));
  assert.equal(calls[2][1], `${metadata.name}@${metadata.version}`);
});

test('a pending tag stops phase two after one request', async () => {
  const f = fixture();
  await assert.rejects(
    verifyRelease({ ...options, version: '0.33.0' }, { capture: f.capture, log: () => {} }),
    { code: 'TAG_PENDING', stage: 'tag' }
  );
  assert.equal(f.calls.length, 1);
  assert.ok(f.calls[0].includes('--fetch-retries=0'));
});

test('identity mismatches never retry or download mismatched metadata', async () => {
  for (const settings of [
    { meta: { name: 'wrong' } },
    { meta: { version: '0.0.0' } },
    { meta: { gitHead: 'c'.repeat(40) } },
    { meta: { dist: {} } },
    { meta: { dist: { integrity: 7, shasum: 'b'.repeat(40) } } },
    { meta: { dist: { integrity: 'sha512-YWJj', shasum: 'bad' } } },
    { pack: { name: 'wrong' } },
    { pack: { version: '0.0.0' } },
    { pack: { integrity: 'sha512-wrong' } },
    { pack: { shasum: 'c'.repeat(40) } },
  ]) {
    const f = fixture(settings);
    await assert.rejects(
      verifyRelease(options, {
        capture: f.capture,
        destination: 'fixture',
        log: () => {},
      }),
      (error) => error.code === 'IDENTITY_MISMATCH'
    );
    assert.equal(f.calls.length, settings.meta ? 2 : 3);
  }
});

test('diagnostics redact credentials and are bounded without hiding code/stage', async () => {
  const logs = [];
  await assert.rejects(
    verifyRelease(options, {
      capture: async () => {
        throw new Error(
          'https://user:secret@example.com token=private npm_secrettoken Bearer privatevalue\n' +
            'x'.repeat(1000)
        );
      },
      destination: 'fixture',
      log: (line) => logs.push(line),
    }),
    (error) => !/secret|private/.test(error.message)
  );
  assert.equal(logs.length, 1);
  assert(!/secret|private|\n/.test(logs[0]));
  assert(logs[0].length < 520);
});
