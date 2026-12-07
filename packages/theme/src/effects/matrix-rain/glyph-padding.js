/** Conservative backing-pixel allowance shared by rasterization and visibility checks. */
export const glyphPadding = (glow) => Math.ceil(glow * 3) + 4;
