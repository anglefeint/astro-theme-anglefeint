import { fastUnit } from '../../utils/random/index.js';
import { numericRevealDuration } from '../effects/numeric-reveal-timing.js';
// Compatibility export; animation timing belongs to the shared numeric effect.
export function estimateDecoderDuration(inputLength, random = fastUnit) {
  return numericRevealDuration({ inputLength, random });
}
