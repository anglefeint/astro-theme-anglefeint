import type { FrameLayer } from './player';

export interface Playback {
  elapsedMs: number;
}

export function createClock(playback: Playback, lit: FrameLayer, dark?: FrameLayer) {
  const { step } = lit;
  const layers = dark ? [lit, dark] : [lit];
  const active = new Set<typeof lit>();
  let selected = lit;
  let transitioning = false;
  let running = false;
  let timer = 0;
  let started = 0;

  const elapsed = () => playback.elapsedMs + performance.now() - started;

  // One wake-up per frame pair. The browser interpolates between steps.
  function schedule() {
    const delay = step - (elapsed() % step);
    timer = window.setTimeout(() => {
      if (!running) return;
      const time = elapsed();
      for (const layer of active) void layer.show(time, started - playback.elapsedMs);
      schedule();
    }, Math.ceil(delay));
  }

  function sync() {
    const time = elapsed();
    for (const layer of layers) {
      if (running && (transitioning || selected === layer)) {
        if (!active.has(layer)) {
          active.add(layer);
          void layer.show(time, started - playback.elapsedMs);
        }
      } else if (active.delete(layer)) {
        layer.clear();
      }
    }
  }

  function pause() {
    if (!running) return;
    playback.elapsedMs = elapsed();
    running = false;
    window.clearTimeout(timer);
    sync();
  }

  return {
    setDark(value: boolean, settled: boolean) {
      selected = value && dark ? dark : lit;
      transitioning = !settled;
      sync();
    },
    resume() {
      if (running) return;
      running = true;
      started = performance.now();
      sync();
      schedule();
    },
    pause,
    dispose: pause,
  };
}
