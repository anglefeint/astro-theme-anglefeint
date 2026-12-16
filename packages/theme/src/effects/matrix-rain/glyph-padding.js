/** Conservative backing-pixel allowance shared by rasterization and visibility checks. */
export function glyphPadding(glow) {
  return Math.ceil(glow * 3) + 4;
}
