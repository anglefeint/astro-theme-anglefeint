export const step = 800;
const count = 16;
export interface FrameLayer {
  show(time: number, origin: number): Promise<void>;
  clear(): void;
}

export async function decode(url: string) {
  const image = new Image();
  image.alt = '';
  image.src = url;
  await image.decode();
  return image;
}

export function createPlayer<T extends object>(
  target: HTMLElement,
  load: (index: number) => Promise<T | null>,
  draw: (a: T, b: T) => Animation[],
  reset: () => void
): FrameLayer {
  const cache = new Map<number, Promise<T | null>>();
  let animations: Animation[] = [];
  let generation = 0;

  function clearAnimations() {
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  function clear() {
    generation++;
    clearAnimations();
    cache.clear();
    reset();
    target.removeAttribute('data-ready');
  }

  async function show(time: number, origin: number) {
    const token = ++generation;
    const index = Math.floor(time / step) % count;
    const ids = [index, (index + 1) % count, (index + 2) % count];
    for (const key of cache.keys()) {
      if (!ids.includes(key)) cache.delete(key);
    }
    for (const key of ids) {
      if (!cache.has(key)) cache.set(key, load(key));
    }
    const [a, b] = await Promise.all([cache.get(ids[0]), cache.get(ids[1])]);
    if (token !== generation) return;
    if (!a || !b) {
      target.removeAttribute('data-ready');
      return;
    }
    clearAnimations();
    animations = draw(a, b);
    // Both exposures share a document timeline even if their images decode apart.
    const start = origin + Math.floor(time / step) * step;
    for (const animation of animations) animation.startTime = start;
    target.setAttribute('data-ready', '');
  }
  return { show, clear };
}
