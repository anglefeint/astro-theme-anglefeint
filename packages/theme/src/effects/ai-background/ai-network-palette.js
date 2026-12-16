// Prepare the old brightness(1.28) / saturate(1.08) intent once, in sRGB.
// Per-primitive tones avoid a full-surface filter; overlap clipping can differ
// from filtering the completed Canvas and needs separate visual validation.
function tone(red, green, blue) {
  function clamp(value) {
    return Math.max(0, Math.min(255, value));
  }
  const channels = [red, green, blue].map((value) => clamp(value * 1.28));
  const luminance = channels[0] * 0.213 + channels[1] * 0.715 + channels[2] * 0.072;
  return channels
    .map((value) => Math.round(clamp(luminance + (value - luminance) * 1.08)))
    .join(',');
}

export const AI_NETWORK_PALETTE = Object.freeze({
  edge: tone(190, 236, 255),
  point: tone(228, 251, 255),
  signal: tone(98, 220, 255),
  head: `rgb(${tone(217, 251, 255)})`,
});
