import { createFrameTask } from './effects/frame-task.js';

// Match the original CSS circle: transparent at 45% of the farthest corner.
export function mountHomeGlow(glow, signal, viewport = window) {
  if (!glow) {
    return;
  }
  let x,
    y,
    active = false;
  const task = createFrameTask(() => {
    if (!active) {
      glow.classList.add('is-tracking');
      active = true;
    }
    const width = viewport.innerWidth;
    const height = viewport.innerHeight;
    const radius = 0.45 * Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    // The texture is centered on its own origin. Only its transform follows the pointer.
    glow.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${radius / 384})`;
  }, viewport);
  viewport.addEventListener(
    'resize',
    () => {
      if (x !== undefined) {
        task.schedule();
      }
    },
    { signal }
  );
  signal.addEventListener('abort', task.dispose, { once: true });
  return (event) => {
    if (x === event.clientX && y === event.clientY) {
      return;
    }
    x = event.clientX;
    y = event.clientY;
    task.schedule();
  };
}
