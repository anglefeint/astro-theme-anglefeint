import { mountAnimationVisibility } from '../effects/animation-visibility.js';

// The Lab owns its reading cards; no dependency on the About modal or network.
export function mountDecoderReadings(root) {
  const binding = mountAnimationVisibility(root.querySelectorAll('.decoder-reading'));
  return () => binding.dispose();
}
