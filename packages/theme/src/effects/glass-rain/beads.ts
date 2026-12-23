import { fastUnit } from '../../utils/random/index.js';
import type { createLensAtlas } from './lens';

interface Bead {
  x: number;
  y: number;
  r: number;
  stretch: number;
}

const cellSize = 48;
const maxRadius = 4.2;
const margin = Math.ceil(maxRadius * 1.5 * 1.3) + 1;

// Lighting repaints the same bead positions. Collisions only repair nearby pixels.
export function createBeads(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lens: ReturnType<typeof createLensAtlas>['draw']
) {
  const columns = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  const cells = Array.from({ length: columns * rows }, (): Bead[] => []);
  const count = Math.min(1100, Math.round((width * height * 585) / 1e6));
  ctx.globalAlpha = 0.9;
  for (let i = 0; i < count; i++) {
    deposit();
  }

  function deposit() {
    const bead = {
      x: fastUnit() * width,
      y: fastUnit() * height,
      r: 0.95 + Math.pow(fastUnit(), 2.6) * (maxRadius - 0.95),
      stretch: 0.91 + fastUnit() * 0.54,
    };
    const index = Math.floor(bead.y / cellSize) * columns + Math.floor(bead.x / cellSize);
    cells[index].push(bead);
    lens(ctx, bead.x, bead.y, bead.r, bead.stretch);
  }

  function repair(bead: Bead) {
    const x = Math.floor(bead.x) - margin,
      y = Math.floor(bead.y) - margin;
    const side = margin * 2 + 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, side, side);
    ctx.clip();
    ctx.clearRect(x, y, side, side);
    visit(bead, margin * 2 + 1, paintNeighbors);
    ctx.restore();
  }

  function paintNeighbors(cell: Bead[]) {
    for (const b of cell) {
      lens(ctx, b.x, b.y, b.r, b.stretch);
    }
  }

  function visit(point: Bead, reach: number, fn: (cell: Bead[]) => void) {
    const left = Math.max(0, Math.floor((point.x - reach) / cellSize));
    const right = Math.min(columns - 1, Math.floor((point.x + reach) / cellSize));
    const top = Math.max(0, Math.floor((point.y - reach) / cellSize));
    const bottom = Math.min(rows - 1, Math.floor((point.y + reach) / cellSize));
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        fn(cells[y * columns + x]);
      }
    }
  }

  function repaint() {
    ctx.clearRect(0, 0, width, height);
    cells.forEach(paintNeighbors);
  }

  function collect(drop: Bead) {
    let volume = 0;
    visit(drop, drop.r + maxRadius, function absorb(cell) {
      for (let i = cell.length - 1; i >= 0; i--) {
        const b = cell[i];
        if ((b.x - drop.x) ** 2 + (b.y - drop.y) ** 2 > (b.r + drop.r) ** 2) {
          continue;
        }
        volume += b.r ** 3;
        cell.splice(i, 1);
        repair(b);
        deposit();
      }
    });
    return volume;
  }
  return { collect, repaint };
}
