import { createEffectScope } from './effects/lifecycle.js';

/** Persistent effects pause in history. Room factories rebuild from lightweight state. */
export function bindCyberAtmosphere(scene) {
  return bindAtmosphere(() => scene, false);
}

export function bindRoomAtmosphere(create) {
  return bindAtmosphere(create, true);
}

function bindAtmosphere(create, rebuild) {
  const scope = createEffectScope('cyber-atmosphere');
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let suspended = false;
  let scene = create();

  function destroy() {
    const previous = scene;
    scene = undefined;
    previous?.controllers.forEach((controller) => controller.dispose());
    previous?.onDispose?.();
  }

  function sync() {
    const paused = suspended || document.hidden || Boolean(preference?.matches);
    scene?.controllers.forEach((controller) => (paused ? controller.pause() : controller.resume()));
  }

  scope.add(destroy);
  scope.listen(document, 'visibilitychange', sync);
  if (preference) {
    scope.listen(preference, 'change', sync);
  }
  scope.listen(window, 'pagehide', (event) => {
    if (!event.persisted) {
      scope.dispose();
      return;
    }
    suspended = true;
    if (rebuild) {
      destroy();
    } else {
      sync();
    }
  });
  scope.listen(window, 'pageshow', () => {
    suspended = false;
    scene ??= create();
    sync();
  });
  scope.listen(document, 'astro:before-swap', scope.dispose);
  sync();
  return scope.dispose;
}
