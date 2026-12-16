import { createHash } from 'node:crypto';

// Hash ordered commands from the seeded renderer. Ignore subpixel math noise across engines.
export function paintDigest(frames) {
  const serialized = JSON.stringify(frames, (_, value) =>
    typeof value === 'number' ? Math.round(value * 1e6) / 1e6 : value
  );
  return createHash('sha256').update(serialized).digest('hex');
}
