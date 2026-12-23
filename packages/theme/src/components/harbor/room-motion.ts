import { bindRoomAtmosphere } from '../../scripts/cyber-atmosphere-lifecycle.js';

// Short touch viewports include phones turned sideways.
const compactQuery = '(max-width: 767px), (max-height: 767px) and (pointer: coarse)';

interface Controller {
  pause(): void;
  resume(): void;
  dispose(): void;
}

interface Scene {
  controllers: Controller[];
  onDispose?: () => void;
}

export function bindRoomMotion(load: () => Promise<() => Scene>, still?: () => () => void) {
  return bindRoomAtmosphere(() => {
    const compact = matchMedia(compactQuery);
    let active = false;
    let pending = false;
    let scene: Scene | undefined;
    let stopStill: (() => void) | undefined;

    function destroy() {
      scene?.controllers.forEach((controller) => controller.dispose());
      scene?.onDispose?.();
      scene = undefined;
    }

    async function sync() {
      if (compact.matches) destroy();
      if (!active || compact.matches) {
        if (!scene) stopStill ??= still?.();
        return;
      }
      if (scene) {
        scene.controllers.forEach((controller) => controller.resume());
        return;
      }
      if (pending) return;
      pending = true;
      try {
        const mount = await load();
        // A resize, tab switch or navigation can finish before the import.
        if (!active || compact.matches) return;
        stopStill?.();
        stopStill = undefined;
        scene = mount();
        scene.controllers.forEach((controller) => controller.resume());
      } catch (error) {
        if (!active) return;
        destroy();
        stopStill ??= still?.();
        console.warn('Harbor effects unavailable', error);
      } finally {
        pending = false;
      }
    }

    compact.addEventListener('change', sync);
    const controller = {
      resume() {
        active = true;
        void sync();
      },
      pause() {
        active = false;
        scene?.controllers.forEach((item) => item.pause());
        if (!scene) stopStill ??= still?.();
      },
      dispose() {
        active = false;
        compact.removeEventListener('change', sync);
        destroy();
        stopStill?.();
      },
    };
    return { controllers: [controller] };
  });
}
