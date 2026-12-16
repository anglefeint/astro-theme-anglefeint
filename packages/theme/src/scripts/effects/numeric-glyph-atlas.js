// One reveal owns this bounded atlas; no global font/color cache survives teardown.
export function createNumericGlyphAtlas(doc, { fontSize, dpr, color, highlight }) {
  const canvas = doc.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }
  const cell = Math.ceil(fontSize * 2 + 8);
  canvas.width = Math.ceil(cell * dpr) * 10;
  canvas.height = Math.ceil(cell * dpr) * 2;
  const pixels = canvas.width / 10;
  const size = pixels / dpr;
  const top = (size - fontSize) / 2;
  ctx.scale(dpr, dpr);
  ctx.font = `${fontSize}px monospace`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  for (let row = 0; row < 2; row++) {
    ctx.fillStyle = row ? highlight : color;
    for (let digit = 0; digit < 10; digit++) {
      ctx.fillText(String(digit), (digit + 0.5) * size, row * size + top);
    }
  }
  function drawDigit(target, digit, { x, y }, bright) {
    target.drawImage(
      canvas,
      digit * pixels,
      bright ? pixels : 0,
      pixels,
      pixels,
      x - size / 2,
      y - top,
      size,
      size
    );
  }
  return {
    drawDigit,
    draw(target, digit, ...placement) {
      const [x, y, bright] = placement;
      drawDigit(target, digit, { x, y }, bright);
    },
    dispose() {
      canvas.height = 0;
      canvas.width = 0;
    },
  };
}
