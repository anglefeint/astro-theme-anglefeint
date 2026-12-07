import test from 'node:test';
import assert from 'node:assert/strict';
import { defineThemeConfig } from '../packages/theme/src/project/defaults.ts';
import { normalizeSharePlatforms } from '../packages/theme/src/utils/share-platforms.ts';

test('sharing keeps three defaults and preserves selected destinations and order independently', () => {
  assert.deepEqual(defineThemeConfig({}).theme.sharing.platforms, ['x', 'telegram', 'email']);
  const platforms = ['email', 'x'];
  const config = defineThemeConfig({ theme: { sharing: { platforms } } });
  assert.deepEqual(config.theme.sharing.platforms, ['email', 'x']);
  platforms.push('telegram');
  assert.deepEqual(config.theme.sharing.platforms, ['email', 'x']);
  config.theme.sharing.platforms.reverse();
  defineThemeConfig({}).theme.sharing.platforms.reverse();
  assert.deepEqual(defineThemeConfig({}).theme.sharing.platforms, ['x', 'telegram', 'email']);
  assert.deepEqual(normalizeSharePlatforms(['telegram']), ['telegram']);
});

test('sharing rejects empty, duplicate or unknown destinations during configuration resolution', () => {
  for (const platforms of [[], ['x', 'x'], ['facebook'], ['X'], ['email', null], 'x', null]) {
    assert.throws(
      () => defineThemeConfig({ theme: { sharing: { platforms } } }),
      /theme\.sharing\.platforms/
    );
  }
});
