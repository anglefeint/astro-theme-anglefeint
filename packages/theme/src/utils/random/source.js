// Particle and glyph loops need cheap samples, not a new typed array per frame.
export function fastUnit() {
  return Math.random();
}

/** A fresh sample per call; no route, label, saved state or build-time seed. */
export function randomUnit() {
  try {
    const value = new Uint32Array(1);
    globalThis.crypto.getRandomValues(value);
    return value[0] / 0x100000000;
  } catch {
    return fastUnit();
  }
}

// Keep the two historical visual sequences stable across layout rebuilds.
export function createLcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function createXorshift(seed) {
  let state = seed >>> 0 || 0x9e3779b9;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}
