import { createEffectScope } from '../effects/lifecycle.js';

/** Own only pointer sampling and cleanup for a supplied glow element. */
export function mountPointerGlow(glow, { target = document } = {}) {
  if (!glow) {
    return;
  }
  const scope = createEffectScope('article-pointer-glow');
  let frame = 0;
  let x = 0;
  let y = 0;
  scope.listen(target, 'mousemove', (event) => {
    x = event.clientX;
    y = event.clientY;
    if (frame) {
      return;
    }
    frame = scope.requestAnimationFrame(() => {
      glow.style.setProperty('--mouse-x', x + 'px');
      glow.style.setProperty('--mouse-y', y + 'px');
      frame = 0;
    });
  });
  return scope.dispose;
}
