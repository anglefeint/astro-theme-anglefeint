import { shuffle } from './shuffle.js';

// Only stable visual IDs are persisted. A blocked store still allows in-page rounds.
const memory = new Map();
export function nextInSession(key, ids, random) {
  if (ids.length < 2) {
    return ids[0];
  }
  const storageKey = 'anglefeint:shuffle:' + key;
  const signature = JSON.stringify(ids);
  let state = memory.get(storageKey);
  try {
    if (!state) {
      state = JSON.parse(globalThis.sessionStorage.getItem(storageKey));
    }
  } catch {
    // Storage may be unavailable or contain invalid JSON.
  }
  const remaining = state?.remaining;
  const previous = ids.includes(state?.previous) ? state.previous : undefined;

  const valid = validRound(state, signature, previous, ids);
  const queue = valid ? remaining : shuffle(ids, { previous, random });
  const next = queue[0];
  const updated = { signature, previous: next, remaining: queue.slice(1) };
  try {
    globalThis.sessionStorage.setItem(storageKey, JSON.stringify(updated));
    memory.delete(storageKey);
  } catch {
    memory.set(storageKey, updated);
  }
  return next;
}

function validRound(state, signature, previous, ids) {
  const remaining = state?.remaining;

  return (
    state?.signature === signature &&
    previous !== undefined &&
    Array.isArray(remaining) &&
    remaining.length > 0 &&
    remaining.length < ids.length &&
    new Set(remaining).size === remaining.length &&
    remaining.every((id) => ids.includes(id) && id !== previous)
  );
}
