import { mountAnimationVisibility } from './effects/animation-visibility.js';

// Keep the rectangular mask and conic scan; do not allocate a diagonal-sized texture.
export function initHomeBorderSignal() {
  const main = document.querySelector('body.page-home main');
  return mountAnimationVisibility(main ? [main] : [], { manageLifecycle: false });
}
