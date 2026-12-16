import test from 'node:test';
import assert from 'node:assert/strict';
import {
  nextInSession,
  pickOther,
  shuffle,
  createLcg,
  createXorshift,
} from '../packages/theme/src/utils/random/index.js';

const ids = Object.freeze(['scan', 'power', 'tiles', 'combined']);

function storage(t, value) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, value });
  t.after(() => {
    if (old) {
      Object.defineProperty(globalThis, 'sessionStorage', old);
    } else {
      delete globalThis.sessionStorage;
    }
  });
}

test('rounds preserve all IDs and avoid repeats even when the next shuffle starts with the last ID', () => {
  assert.deepEqual(shuffle(ids, { previous: 'scan', random: () => 0 }), [
    'power',
    'scan',
    'tiles',
    'combined',
  ]);
  assert.equal(
    pickOther(ids, 'power', () => 0.4),
    'tiles'
  );
  assert.equal(pickOther(['one'], 'one'), 'one');
  assert.equal(pickOther([], undefined), undefined);
});

test('session rounds survive module reload, reject broken queues and keep unrelated callers separate', async (t) => {
  const data = new Map();
  storage(t, { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) });
  const random = createLcg(1);
  const first = nextInSession('cover', ids, random);
  const { nextInSession: afterReload } =
    await import('../packages/theme/src/utils/random/session.js?fresh');
  const picks = [first, ...Array.from({ length: 79 }, () => afterReload('cover', ids, random))];
  for (let i = 0; i < picks.length; i += 4) {
    assert.deepEqual(new Set(picks.slice(i, i + 4)), new Set(ids));
    if (i) {
      assert.notEqual(picks[i], picks[i - 1]);
    }
  }
  const key = [...data.keys()][0];
  data.set(key, '{');
  assert.equal(
    afterReload('cover', ids, () => 0),
    'scan'
  );
  const state = JSON.parse(data.get(key));
  data.set(key, JSON.stringify({ ...state, remaining: ['unknown'] }));
  assert.equal(
    afterReload('cover', ids, () => 0),
    'power'
  );
  assert.equal(
    afterReload('other', ids, () => 0),
    'scan'
  );
  assert.equal(
    afterReload('cover', ['a', 'b'], () => 0),
    'a'
  );
});

test('blocked session storage falls back to an in-memory round', (t) => {
  storage(t, {
    getItem() {
      throw Error('denied');
    },
    setItem() {
      throw Error('denied');
    },
  });
  assert.deepEqual(
    ids.map(() => nextInSession('blocked', ids, () => 0)),
    ids
  );
});

test('seeded drawing sources retain their original first samples', () => {
  assert.equal(createLcg(1)(), 1015568748 / 2 ** 32);
  assert.equal(createXorshift(1)(), 270369 / 2 ** 32);
});
