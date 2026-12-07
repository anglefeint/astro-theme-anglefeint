import { createEffectScope } from '../effects/lifecycle.js';

// About's small convenience API shares resource ownership, not page state.
export function createLifetime() {
  const scope = createEffectScope('about-resource');
  return {
    signal: scope.signal,
    timeout: scope.setTimeout,
    clearTimeout: scope.clearTimeout,
    frame: scope.requestAnimationFrame,
    observe(observer) {
      scope.add(() => observer.disconnect());
      return observer;
    },
    dispose: scope.dispose,
  };
}
