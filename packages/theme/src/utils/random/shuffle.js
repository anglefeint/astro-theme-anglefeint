import { randomIndex } from './variant.js';

// Forward Fisher-Yates. If a round would repeat, swap with a random later item.
export function shuffle(items, { previous, random } = {}) {
  const result = [...items];
  for (let i = 0; i < result.length - 1; i++) {
    const j = i + randomIndex(result.length - i, random);
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.length > 1 && result[0] === previous) {
    const j = 1 + randomIndex(result.length - 1, random);
    [result[0], result[j]] = [result[j], result[0]];
  }
  return result;
}
