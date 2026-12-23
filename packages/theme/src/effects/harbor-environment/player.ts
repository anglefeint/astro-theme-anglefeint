const count = 16;
export interface FrameLayer {
  readonly step: number;
  show(time: number, origin: number): Promise<void>;
  clear(): void;
}

type Frame = { images: HTMLImageElement[]; ready: Promise<boolean> };

function prepare(urls: string[], previous?: Frame): Frame {
  const images = previous?.images ?? urls.map(() => new Image());
  const pending = images.map((image, i) => {
    image.alt = '';
    image.src = urls[i];
    return image.decode();
  });
  return {
    images,
    ready: Promise.all(pending).then(
      () => true,
      () => false
    ),
  };
}

function release(frame: Frame) {
  for (const image of frame.images) image.removeAttribute('src');
}

// Keep the incoming image mounted when it becomes the base of the next blend.
export function mountPair(target: HTMLElement, current: HTMLImageElement, next: HTMLImageElement) {
  if (target.lastElementChild === current) {
    target.firstElementChild?.remove();
    target.append(next);
  } else {
    target.replaceChildren(current, next);
  }
}

export function createPlayer(
  target: HTMLElement,
  step: number,
  sources: (index: number) => string[],
  draw: (a: HTMLImageElement[], b: HTMLImageElement[]) => Animation[],
  reset: () => void
): FrameLayer {
  const cache = new Map<number, Frame>();
  let animations: Animation[] = [];
  let generation = 0;

  function clearAnimations() {
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  function clear() {
    generation++;
    clearAnimations();
    reset();
    for (const frame of cache.values()) release(frame);
    cache.clear();
    target.removeAttribute('data-ready');
  }

  function get(index: number, previous?: Frame) {
    let frame = cache.get(index);
    if (!frame) {
      frame = prepare(sources(index), previous);
      cache.set(index, frame);
    }
    return frame;
  }

  async function show(time: number, origin: number) {
    const token = ++generation;
    const index = Math.floor(time / step) % count;
    const next = (index + 1) % count;
    const ahead = (index + 2) % count;
    // Keep the displayed pair intact while a slow or skipped frame decodes.
    for (const [key, frame] of cache) {
      if (key !== index && key !== next && key !== ahead && !frame.images[0].isConnected) {
        cache.delete(key);
        release(frame);
      }
    }
    const a = get(index);
    const b = get(next);
    if (cache.size === 2) get(ahead);
    const ready = await Promise.all([a.ready, b.ready]);
    if (token !== generation) return;
    if (!ready.every(Boolean)) {
      clear();
      return;
    }
    clearAnimations();
    animations = draw(a.images, b.images);
    // Both exposures share a document timeline even if their images decode apart.
    const start = origin + Math.floor(time / step) * step;
    for (const animation of animations) animation.startTime = start;
    target.setAttribute('data-ready', '');

    // Only retarget detached images, after the new pair is on screen.
    let spare: Frame | undefined;
    for (const [key, frame] of cache) {
      if (key === index || key === next || key === ahead) continue;
      cache.delete(key);
      if (!spare && !cache.has(ahead)) spare = frame;
      else release(frame);
    }
    get(ahead, spare);
  }
  return { step, show, clear };
}
