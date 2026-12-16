// Describe the renderer's integer CSS grid without rounding its physical-pixel positions.
export function createGlyphPhases(dpr, grid) {
  if (!Number.isFinite(dpr) || dpr < 1 || dpr > 2 || !Number.isInteger(dpr * 4)) {
    return;
  }
  if (Number.isInteger(dpr)) {
    return [{ x: 0, y: 0 }];
  }
  if (!grid || ![grid.xStep, grid.xOffset, grid.yStep].every(Number.isInteger)) {
    return;
  }
  function fraction(value) {
    return ((value % 1) + 1) % 1;
  }
  const xs = [
    ...new Set(
      Array.from({ length: 4 }, (_, i) => fraction((grid.xOffset + i * grid.xStep) * dpr))
    ),
  ];
  const ys = [...new Set(Array.from({ length: 4 }, (_, i) => fraction(i * grid.yStep * dpr)))];
  return xs.flatMap((x) => ys.map((y) => ({ x, y })));
}

export function sameGlyphGrid(a, b) {
  return a?.xStep === b?.xStep && a?.xOffset === b?.xOffset && a?.yStep === b?.yStep;
}
