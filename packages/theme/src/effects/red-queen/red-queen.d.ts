/** Native video/image playback; returns a disposer. Sources/labels belong to the supplied root. */
export function mountRedQueen(
  root: Element | null,
  options?: { reducedMotion?: boolean; autoPlay?: boolean }
): () => void;
