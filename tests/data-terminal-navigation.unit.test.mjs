import { URL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseRoute,
  resolveRoute,
} from '../packages/theme/src/scripts/data-terminal/navigation/parse.js';
import { navigationUrl } from '../packages/theme/src/scripts/data-terminal/navigation/serialize.js';
import { createSiteSearch } from '../packages/theme/src/scripts/data-terminal/site-search.js';
import {
  readPreferences,
  writePreferences,
} from '../packages/theme/src/scripts/data-terminal/personal/preferences.js';

const base = '/en/dldata/';
const origin = 'https://example.invalid';
test('route restoration distinguishes root, home and an empty directory and tolerates invalid escapes', () => {
  const model = { records: [], topics: [], defaultCategory: 'computing' };
  for (const [category, cwd] of [
    ['', '/'],
    ['user-', '/home'],
    ['', '/dldata'],
  ]) {
    const url = navigationUrl({ mode: 'browse', category, cwd }, 'graph', base, origin);
    const route = parseRoute(url, base);
    assert.equal(route.pane, 'graph');
    assert.equal(resolveRoute(route, model).cwd, cwd);
  }
  assert.deepEqual(parseRoute(new URL(base + 'AF-1/#files/%zz', origin), base), {
    pane: 'files',
    currentId: 'AF-1',
  });
  const url = navigationUrl({ mode: 'search', query: 'a & b' }, 'files', base, origin);
  assert.equal(url.search, '');
  assert.equal(parseRoute(url, base).query, 'a & b');
});
test('same-query loads share work, superseded matches stay unread and failures can retry', async () => {
  const pending = Promise.withResolvers();
  let attempts = 0;
  const search = createSiteSearch([], async (query) => {
    if (query === 'old') {
      return pending.promise;
    }
    if (query === 'retry' && ++attempts === 1) {
      throw new Error('unavailable');
    }
    return [];
  });
  const old = search.load('old');
  assert.equal(search.load('old'), old);
  const latest = await search.load('new');
  pending.resolve([{ data: () => assert.fail('superseded hit') }]);
  assert.equal(await old, undefined);
  assert.equal(search.results('new'), latest);
  assert.equal(search.results('old'), undefined);
  await assert.rejects(search.load('retry'), /unavailable/);
  assert.deepEqual(await search.load('retry'), []);
});
test('optional preferences reject malformed data and tolerate unavailable storage', () => {
  const defaults = { expanded: false, view: '' };
  assert.deepEqual(readPreferences({ getItem: () => '{' }), defaults);
  assert.deepEqual(readPreferences({ getItem: () => '{"expanded":1,"view":"../bad"}' }), defaults);
  writePreferences(
    { expanded: true },
    {
      setItem() {
        throw new Error('denied');
      },
    }
  );
});

test('superseded final search batch is discarded before reading stale hits', async () => {
  const started = Promise.withResolvers();
  const batch = Promise.withResolvers();
  const search = createSiteSearch([], async (query) =>
    query === 'new'
      ? []
      : [
          {
            data() {
              started.resolve();
              return batch.promise;
            },
          },
        ]
  );
  const old = search.load('old');
  await started.promise;
  const current = await search.load('new');
  batch.resolve({
    get url() {
      throw new Error('stale hit');
    },
  });
  assert.equal(await old, undefined);
  assert.equal(search.results('new'), current);
});
