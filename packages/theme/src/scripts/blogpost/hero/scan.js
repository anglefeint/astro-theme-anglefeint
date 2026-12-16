export async function loadEdge(image) {
  try {
    const current = image.currentSrc || image.src;
    const edges = JSON.parse(image.dataset.edgeSources || '{}');
    const url = Object.entries(edges).find(
      ([key]) => new URL(key, document.baseURI).href === current
    )?.[1];
    if (url) {
      const edge = new Image();
      edge.fetchPriority = 'low';
      edge.src = url;
      await edge.decode();
      if (current === (image.currentSrc || image.src)) {
        return edge.src;
      }
    }
  } catch {
    // Use the tinted grid if the matching outline is unavailable.
  }
}

export function scan({ outline, beam, animate }, delay = 0) {
  animate(
    outline,
    { clipPath: ['inset(0 0 0 0)', 'inset(100% 0 0 0)'], opacity: [1, 1] },
    1300,
    delay
  );
  animate(
    beam,
    { transform: ['translateY(0)', 'translateY(100%)'], opacity: [0, 1, 1, 1, 0] },
    1300,
    delay
  );
}
