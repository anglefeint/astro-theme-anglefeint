// Both lamp photos share this coordinate system.
export const harborWidth = 1774;
export const harborHeight = 887;
export const mullionLeft = 48;
export const mullionRight = 78;
export const trackEnd = 610;
export const departureInterval = 16;

const vanishingX = 670;
const lengthRatio = 0.34;
const entryGap = 6;
// Solve for the tail clearing the full-width photo, leaving one second of empty track.
const travelSeconds = departureInterval - 1;
const speed =
  Math.log((vanishingX + entryGap) / ((vanishingX - trackEnd) * (1 - lengthRatio))) / travelSeconds;

// Anchor the leading (right) edge just outside the visible crop. Recover
// the near end from the same perspective ratio used along the whole track.
export function trainPosition(left: number, seconds: number) {
  const distance = (vanishingX - left + entryGap) * Math.exp(-speed * seconds);
  const far = vanishingX - distance;
  const span = (distance * lengthRatio) / (1 - lengthRatio);
  return { near: far - span, far, span };
}

// Follow the top of the deck below the railing. Ease from a 0.225 slope
// to 0.36 across the pier (x=265..355), then into the distant bend.
export function trackY(x: number) {
  // Beyond the last pier the dark stretch of deck flattens into the skyline.
  const approach = Math.min(x, 570);
  const pier = Math.max(0, approach - 265) ** 2 - Math.max(0, approach - 355) ** 2;
  const bend = Math.max(0, approach - 490) ** 2;
  return 326 + 0.225 * approach + 0.00075 * pier + 0.0008 * bend + 0.3 * (x - approach);
}
