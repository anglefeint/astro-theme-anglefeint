import { glyphPadding } from './glyph-padding.js';

/** Text metrics only; callers own font invalidation and viewport/motion policy. */
export function createGlyphBounds(characters) {
  const cache = new Map();
  return {
    clear: () => cache.clear(),
    measure(ctx, font) {
      if (cache.has(font)) {
        return cache.get(font);
      }
      if (typeof ctx.measureText !== 'function') {
        return null;
      }
      const previousFont = ctx.font;
      if (previousFont !== font) {
        ctx.font = font;
      }
      try {
        const bounds = { left: 0, right: 0, top: 0, bottom: 0 };
        for (const char of new Set(characters)) {
          const m = ctx.measureText(char);
          const values = [
            m.actualBoundingBoxLeft,
            m.actualBoundingBoxRight,
            m.actualBoundingBoxAscent,
            m.actualBoundingBoxDescent,
          ];
          if (values.some((value) => !Number.isFinite(value))) {
            cache.set(font, null);
            return null;
          }
          for (const [index, key] of ['left', 'right', 'top', 'bottom'].entries()) {
            bounds[key] = Math.max(bounds[key], values[index]);
          }
        }
        cache.set(font, bounds);
        return bounds;
      } finally {
        if (ctx.font !== previousFont) {
          ctx.font = previousFont;
        }
      }
    },
  };
}

/** Retain all ink and the same conservative head-shadow margin used by the atlas. */
export function glyphIntersectsViewport(bounds, x, y, ...viewport) {
  const [width, height, glow, dpr] = viewport;
  return headVisible(bounds, { x, glow }, y, { width, height, dpr });
}

export function headVisible(bounds, { x, glow }, y, { width, height, dpr }) {
  if (!bounds) {
    return true;
  }
  const padding = glyphPadding(glow) / dpr;
  return (
    x + bounds.right + padding >= 0 &&
    x - bounds.left - padding <= width &&
    y + bounds.bottom + padding >= 0 &&
    y - bounds.top - padding <= height
  );
}
