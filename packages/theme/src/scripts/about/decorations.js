import { mountAnimationVisibility } from '../effects/animation-visibility.js';

// Observe stable containers, not the moving sweep/runner, so pausing cannot strand it.
export function initAboutDecorations() {
  const visibility = mountAnimationVisibility(
    document.querySelectorAll('.about-toc, .hacker-title-bar, .terminal-backdrop__flicker')
  );
  return () => visibility.dispose();
}
