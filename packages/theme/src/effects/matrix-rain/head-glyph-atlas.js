import { glyphPadding } from './glyph-padding.js';
import { createGlyphPhases } from './glyph-phases.js';

const MAX_PIXELS = 4 * 1024 * 1024;
const BATCH_SIZE = 8;

const bounds = [
  'actualBoundingBoxLeft',
  'actualBoundingBoxRight',
  'actualBoundingBoxAscent',
  'actualBoundingBoxDescent',
];

// Own pixels and a bounded demand queue, not scheduling, fonts or page lifecycle.
export function createHeadGlyphAtlas({
  characters,
  font,
  color,
  glow,
  dpr,
  pixelGrid,
  createCanvas,
  createBitmap = globalThis.createImageBitmap?.bind(globalThis),
}) {
  const phases = createGlyphPhases(dpr, pixelGrid);
  if (!phases || !createBitmap || !Number.isFinite(glow) || glow < 0) {
    return;
  }
  const glyphs = [...new Set(characters)];
  if (!glyphs.length || glyphs.length > 256) {
    return;
  }
  const canvas = createCanvas();
  const ctx = canvas?.getContext('2d');
  if (!ctx) {
    return;
  }

  const layout = measureGrid(ctx, glyphs, phases.length, { font, dpr, glow });
  if (!layout) {
    releaseCanvas(canvas);
    return;
  }
  const { cellWidth, cellHeight, columns, rows } = layout;
  const scratch = createCanvas();
  const paint = scratch?.getContext('2d');
  if (!paint) {
    releaseCanvas(canvas);
    if (scratch) {
      releaseCanvas(scratch);
    }
    return;
  }
  canvas.width = cellWidth * columns;
  canvas.height = cellHeight * rows;
  scratch.width = cellWidth * BATCH_SIZE;
  scratch.height = cellHeight;

  const entries = createEntries(glyphs, phases, layout);
  return createQueue({ canvas, ctx, scratch, paint, createBitmap }, entries, layout, {
    font,
    color,
    glow,
    dpr,
  });
}

function releaseCanvas(canvas) {
  canvas.height = 0;
  canvas.width = 0;
}

function measureGrid(ctx, glyphs, phaseCount, { font, dpr, glow }) {
  ctx.font = font;
  const metrics = glyphs.map((glyph) => ctx.measureText(glyph));

  if (metrics.some((m) => bounds.some((key) => !Number.isFinite(m[key])))) {
    return;
  }
  // shadowBlur is in backing pixels, independent of the text's scale transform.
  const padding = glyphPadding(glow);
  function extent(key) {
    return Math.ceil(Math.max(0, ...metrics.map((m) => m[key])) * dpr) + padding;
  }
  const left = extent(bounds[0]),
    top = extent(bounds[2]);
  const cellWidth = left + extent(bounds[1]) + 1;
  const cellHeight = top + extent(bounds[3]) + 1;
  const count = glyphs.length * phaseCount;
  const columns = Math.ceil(Math.sqrt(count)),
    rows = Math.ceil(count / columns);
  if (cellWidth * columns * cellHeight * rows > MAX_PIXELS) {
    return;
  }

  return { cellWidth, cellHeight, columns, rows, left, top };
}

function createEntries(glyphs, phases, { columns, cellWidth, cellHeight }) {
  const entries = new Map();
  let index = 0;
  for (const phase of phases) {
    for (const glyph of glyphs) {
      entries.set(`${glyph}:${phase.x}:${phase.y}`, {
        glyph,
        ...phase,
        sx: (index % columns) * cellWidth,
        sy: Math.floor(index / columns) * cellHeight,
        ready: false,
      });
      index++;
    }
  }

  return entries;
}

function createQueue({ canvas, ctx, scratch, paint, createBitmap }, entries, layout, style) {
  const { cellWidth, cellHeight, left, top } = layout;
  const { dpr } = style;
  const pending = new Set();
  let disposed = false,
    preparing = false;
  return {
    get pending() {
      return !disposed && pending.size > 0;
    },
    async prepareBatch() {
      if (disposed || preparing || !pending.size) {
        return;
      }
      preparing = true;
      let bitmap;
      try {
        const batch = [...pending].slice(0, BATCH_SIZE);
        batch.forEach((entry) => {
          pending.delete(entry);
          entry.preparing = true;
        });

        paintBatch({ paint, scratch }, batch, layout, style);
        // Resolve only this small batch, so deferred shadows cannot accumulate in the atlas.
        bitmap = await createBitmap(scratch);
        if (disposed) {
          return;
        }

        copyBatch(ctx, bitmap, batch, layout);
      } finally {
        bitmap?.close();
        preparing = false;
      }
    },
    draw(target, glyph, x, y) {
      if (disposed) {
        return false;
      }
      const px = x * dpr,
        py = y * dpr;
      const entry = entries.get(`${glyph}:${px - Math.floor(px)}:${py - Math.floor(py)}`);
      if (!entry) {
        return false;
      }
      if (!entry.ready) {
        if (!entry.preparing) {
          pending.add(entry);
        }
        return false;
      }
      target.drawImage(
        canvas,
        entry.sx,
        entry.sy,
        cellWidth,
        cellHeight,
        (Math.floor(px) - left) / dpr,
        (Math.floor(py) - top) / dpr,
        cellWidth / dpr,
        cellHeight / dpr
      );
      return true;
    },
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      entries.clear();
      pending.clear();

      releaseCanvas(canvas);
      releaseCanvas(scratch);
    },
  };
}

function paintBatch(
  { paint, scratch },
  batch,
  { cellWidth, left, top },
  { dpr, font, color, glow }
) {
  paint.setTransform(1, 0, 0, 1, 0, 0);
  paint.clearRect(0, 0, scratch.width, scratch.height);
  paint.setTransform(dpr, 0, 0, dpr, 0, 0);
  paint.font = font;
  paint.fillStyle = color;
  paint.shadowColor = '#50ff90';
  paint.shadowBlur = glow;
  batch.forEach((entry, i) =>
    paint.fillText(entry.glyph, (i * cellWidth + left + entry.x) / dpr, (top + entry.y) / dpr)
  );
}

function copyBatch(ctx, bitmap, batch, { cellWidth, cellHeight }) {
  batch.forEach((entry, i) => {
    ctx.drawImage(
      bitmap,
      i * cellWidth,
      0,
      cellWidth,
      cellHeight,
      entry.sx,
      entry.sy,
      cellWidth,
      cellHeight
    );
    entry.ready = true;
    entry.preparing = false;
  });
}
