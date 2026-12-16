import { createEffectScope } from '../effects/lifecycle.js';

const instances = new WeakMap();

/** Own only pointer sampling and cleanup for a supplied glow element. */
export function mountPointerGlow(glow, { target = document } = {}) {
  if (!glow) {
    return () => {};
  }
  if (instances.has(glow)) {
    return instances.get(glow);
  }
  const scope = createEffectScope('article-pointer-glow');
  let frame = 0;
  let x = 0;
  let y = 0;
  scope.add(() => instances.delete(glow));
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
  instances.set(glow, scope.dispose);
  return scope.dispose;
}
