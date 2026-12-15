import { mountAnimationVisibility } from './effects/animation-visibility.js';

// All four edge animations share the visibility state of the main panel.
export function initHomeBorderSignal() {
  const main = document.querySelector('body.page-home main');
  return mountAnimationVisibility(main ? [main] : [], { manageLifecycle: false });
}
