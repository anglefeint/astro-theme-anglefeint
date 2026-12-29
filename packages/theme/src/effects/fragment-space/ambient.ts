import { createRockField } from './rocks';
import { compactQuery } from '../../utils/compact-viewport';

// Share a clock for slow motion. The brief meteor keeps the browser's native frame rate.
const intervalMs = 100;

export function createAmbientClock(sky: HTMLElement, layer: HTMLElement) {
  let updateRocks: ReturnType<typeof createRockField> | undefined;
  const compact = matchMedia(compactQuery);
  let animations: Animation[] = [];
  let timer: number | undefined;
  let elapsed = 0;
  let start = 0;

  function collect() {
    // Compact and reduced-motion styles can remove or recreate CSS animations.
    animations = sky.getAnimations({ subtree: true }).filter((animation) => {
      const target = (animation.effect as KeyframeEffect | null)?.target;
      return target?.matches('.planet-halo, .space-star');
    });
    tick();
  }

  function tick() {
    const time = performance.now() - start;
    updateRocks?.(time, compact.matches);
    for (const animation of animations) {
      // A style change can cancel an animation before the media query event fires.
      // Seeking a cancelled animation would restart it alongside its replacement.
      if (animation.playState !== 'idle') {
        animation.currentTime = time;
      }
    }
  }

  function resume() {
    if (timer !== undefined) {
      return;
    }
    updateRocks ??= createRockField(layer);
    start = performance.now() - elapsed;
    collect();
    compact.addEventListener('change', collect);
    timer = window.setInterval(tick, intervalMs);
  }

  function pause() {
    if (timer === undefined) {
      return;
    }
    elapsed = performance.now() - start;
    window.clearInterval(timer);
    timer = undefined;
    compact.removeEventListener('change', collect);
    animations = [];
  }

  return { resume, pause };
}
