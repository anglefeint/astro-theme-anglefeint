import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screenInsets } from '../packages/theme/src/scripts/data-terminal/page-chrome.js';

test('maximized source fills visible glass without reserving header or terminal bars', () => {
  assert.deepEqual(screenInsets({ top: 26, left: 26, right: 1174, bottom: 1400 }, 1200, 900), {
    top: 28,
    right: 28,
    bottom: 0,
    left: 28,
  });
});

test('scrolling to the footer clips maximized bounds to the viewport and lower glass edge', () => {
  assert.deepEqual(screenInsets({ top: -450, left: 26, right: 1174, bottom: 864 }, 1200, 900), {
    top: 0,
    right: 28,
    bottom: 38,
    left: 28,
  });
});

test('a small screen preserves its visible casing on all four edges', () => {
  assert.deepEqual(screenInsets({ top: 12, left: 8, right: 382, bottom: 830 }, 390, 844), {
    top: 14,
    right: 10,
    bottom: 16,
    left: 10,
  });
});
