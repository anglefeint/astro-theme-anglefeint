import { mountAnimationVisibility } from '../effects/animation-visibility.js';

// The directory runner still moves; the title rule is now entirely static.
export function initAboutDecorations() {
  const visibility = mountAnimationVisibility(document.querySelectorAll('.about-toc'));
  return () => visibility.dispose();
}
