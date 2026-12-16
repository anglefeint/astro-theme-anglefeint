import { createEffectScope } from './effects/lifecycle.js';
import { mountAnimationVisibility } from './effects/animation-visibility.js';

let cleanup;
// ThemeFrame selects shared decorative clocks. Audio and route effects stay independent.
export function initSharedDecorations() {
  cleanup?.();
  const nodes = document.querySelectorAll('[data-effect-cursor]');
  if (!nodes.length) {
    return;
  }
  const scope = createEffectScope('shared decorations');
  const visibility = mountAnimationVisibility(nodes);
  scope.add(() => visibility.dispose());
  scope.listen(window, 'pagehide', (event) => {
    if (!event.persisted) {
      scope.dispose();
    }
  });
  scope.listen(document, 'astro:before-swap', scope.dispose);
  cleanup = scope.dispose;
  return scope.dispose;
}
