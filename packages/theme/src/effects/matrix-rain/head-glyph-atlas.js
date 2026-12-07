import { glyphPadding } from './glyph-padding.js';

const MAX_PIXELS = 4 * 1024 * 1024;

// Rasterization only: no page selectors, animation clocks or font-loading listeners.
export function createHeadGlyphAtlas({ characters, font, color, glow, dpr, createCanvas }) {
  // Fractional backing-pixel phases need a separate cache policy. Keep native text there.
  if (!Number.isInteger(dpr) || dpr < 1 || dpr > 2 || !Number.isFinite(glow) || glow < 0) return;
  const glyphs = [...new Set(characters)];
  if (!glyphs.length || glyphs.length > 256) return;
  const canvas = createCanvas();
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  ctx.font = font;
  const metrics = glyphs.map((glyph) => ctx.measureText(glyph));
  const bounds = [
    'actualBoundingBoxLeft',
    'actualBoundingBoxRight',
    'actualBoundingBoxAscent',
    'actualBoundingBoxDescent',
  ];
  if (metrics.some((m) => bounds.some((key) => !Number.isFinite(m[key])))) return;
  // shadowBlur is in backing pixels, independent of the text's scale transform.
  const padding = glyphPadding(glow);
  const extent = (key) => Math.ceil(Math.max(0, ...metrics.map((m) => m[key])) * dpr) + padding;
  const left = extent('actualBoundingBoxLeft');
  const top = extent('actualBoundingBoxAscent');
  const cellWidth = left + extent('actualBoundingBoxRight');
  const cellHeight = top + extent('actualBoundingBoxDescent');
  const columns = Math.ceil(Math.sqrt(glyphs.length));
  const rows = Math.ceil(glyphs.length / columns);
  if (cellWidth * columns * cellHeight * rows > MAX_PIXELS) return;
  canvas.width = cellWidth * columns;
  canvas.height = cellHeight * rows;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.shadowColor = '#50ff90';
  ctx.shadowBlur = glow;
  const entries = new Map();
  glyphs.forEach((glyph, index) => {
    const sx = (index % columns) * cellWidth;
    const sy = Math.floor(index / columns) * cellHeight;
    ctx.fillText(glyph, (sx + left) / dpr, (sy + top) / dpr);
    entries.set(glyph, { sx, sy });
  });
  let disposed = false;
  return {
    draw(target, glyph, x, y) {
      const entry = entries.get(glyph);
      if (disposed || !entry || !Number.isInteger(x * dpr) || !Number.isInteger(y * dpr))
        return false;
      target.drawImage(
        canvas,
        entry.sx,
        entry.sy,
        cellWidth,
        cellHeight,
        x - left / dpr,
        y - top / dpr,
        cellWidth / dpr,
        cellHeight / dpr
      );
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      entries.clear();
      canvas.width = canvas.height = 0;
    },
  };
}
