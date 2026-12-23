import { createEffectScope } from './effects/lifecycle.js';

/** Coordinate supplied effects; selectors and scene generation stay with the caller. */
export function bindCyberAtmosphere({ controllers, onDispose = () => {} }) {
  const scope = createEffectScope('cyber-atmosphere');
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let suspended = false;
  scope.add(onDispose);
  scope.add(() => controllers.forEach((controller) => controller.dispose()));
  function sync() {
    const paused = suspended || document.hidden || Boolean(preference?.matches);
    controllers.forEach((controller) => (paused ? controller.pause() : controller.resume()));
  }
  scope.listen(document, 'visibilitychange', sync);
  if (preference) {
    scope.listen(preference, 'change', sync);
  }
  scope.listen(window, 'pagehide', (event) => {
    if (event.persisted) {
      suspended = true;
      sync();
    } else {
      scope.dispose();
    }
  });
  scope.listen(window, 'pageshow', () => {
    suspended = false;
    sync();
  });
  scope.listen(document, 'astro:before-swap', scope.dispose);
  sync();
  return scope.dispose;
}
