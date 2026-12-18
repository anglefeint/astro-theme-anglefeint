import test from 'node:test';
import assert from 'node:assert/strict';
import { readMusicState, writeMusicState } from '../packages/theme/src/scripts/music/storage.js';
import { normalizeMusic } from '../packages/theme/src/utils/music.ts';

test('music configuration and storage handle disabled, malformed and denied input', () => {
  assert.equal(normalizeMusic().enabled, false);
  assert.equal(normalizeMusic({ enabled: true, tracks: [] }).enabled, false);
  assert.throws(
    () => normalizeMusic({ enabled: true, tracks: [{ title: '', src: '/a.mp3' }] }),
    /tracks.0/
  );
  assert.throws(
    () => normalizeMusic({ enabled: true, tracks: [{ title: 'A', src: 'javascript:alert(1)' }] }),
    /src/
  );
  function denied() {
    throw new Error('denied');
  }
  assert.equal(readMusicState(denied), null);
  assert.doesNotThrow(() => writeMusicState(denied, {}));
  assert.equal(
    readMusicState(() => ({ getItem: () => '{' })),
    null
  );
});

test('session resume defaults off and only accepts boolean true', () => {
  for (const [input, expected] of [
    [undefined, false],
    ['true', false],
    [true, true],
    [false, false],
  ]) {
    const value = readMusicState(() => ({
      getItem: () => JSON.stringify({ src: '/one.mp3', time: 12, shouldResume: input }),
    }));
    assert.equal(value.shouldResume, expected);
    assert.equal(value.time, 12);
  }
});
