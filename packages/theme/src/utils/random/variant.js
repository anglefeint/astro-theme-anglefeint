import { randomUnit } from './source.js';

// Zero-based for array choices. Visual class names below remain one-based.
export function randomIndex(count, random = randomUnit) {
  const value = random();
  return Math.min(count - 1, Math.max(0, Math.floor((Number.isFinite(value) ? value : 0) * count)));
}

export function pickOther(items, previous, random = randomUnit) {
  if (items.length < 2) {
    return items[0];
  }
  const skip = items.indexOf(previous);
  const i = randomIndex(items.length - (skip < 0 ? 0 : 1), random);
  return items[skip >= 0 && i >= skip ? i + 1 : i];
}

function hashString(value) {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 33) ^ value.charCodeAt(i);
  }
  return Math.abs(hash) >>> 0;
}

export function stableVariant(seed, count) {
  return (hashString(seed) % count) + 1;
}

/**
 * Pure variant policy shared by unrelated visual components.
 * @param {{count: number, mode?: string, index?: number, fixed?: number, random?: () => number}} options
 */
export function selectVisualVariant({
  count,
  mode = 'random',
  index = 0,
  fixed = 1,
  random = randomUnit,
}) {
  const total = Number.isFinite(count) ? Math.max(1, Math.trunc(count)) : 1;
  if (mode === 'fixed') {
    return Math.min(total, Math.max(1, Math.trunc(fixed) || 1));
  }
  if (mode === 'sequential') {
    return (Math.max(0, Math.trunc(index) || 0) % total) + 1;
  }
  return randomIndex(total, random) + 1;
}
