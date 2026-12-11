import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  transferProgress,
  byteSize,
} from '../packages/theme/src/scripts/data-terminal/transfer-progress.js';
test('known byte totals produce honest bounded progress without inventing unknown totals', () => {
  assert.deepEqual(transferProgress(512, 2048), { loaded: 512, total: 2048, percent: 25 });
  assert.equal(transferProgress(4096, 2048).percent, 100);
  assert.deepEqual(transferProgress(512, 0), { loaded: 512, total: undefined, percent: undefined });
  assert.equal(transferProgress(NaN, Infinity).percent, undefined);
  assert.equal(transferProgress(-1, 100).loaded, 0);
  assert.equal(byteSize(2048), '2 KiB');
  assert.equal(byteSize(1572864), '1.5 MiB');
});
