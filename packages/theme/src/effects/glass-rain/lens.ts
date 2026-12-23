import type { RainLighting } from './lighting';

const columns = 12;
const rows = 6;
const tile = 48;
const bank = tile * rows;

export function createLensAtlas(
  light: RainLighting,
  width: number,
  height: number,
  canvas: HTMLCanvasElement
) {
  const bounds = canvas.getBoundingClientRect();
  const source = light.lit.getBoundingClientRect();
  const atlas = document.createElement('canvas');
  atlas.width = columns * tile;
  atlas.height = bank * (light.dark ? 3 : 1);
  const ctx = atlas.getContext('2d')!;
  bake(ctx, light.lit, bounds, source, false, light.lensLight);
  let ready = false;
  let level = 0;
  let offset = 0;

  // Mix once per light level in the third bank. Each drop still costs one blit.
  function relight(mix: number) {
    const next = Math.round(mix * 16) / 16;
    if (next === level || !light.dark?.complete || !light.dark.naturalWidth) {
      return false;
    }
    if (!ready) {
      bake(ctx, light.dark, bounds, source, true, light.lensLight);
      ready = true;
    }
    level = next;
    offset = next * bank;
    if (next > 0 && next < 1) {
      offset = bank * 2;
      const w = atlas.width;
      ctx.save();
      ctx.clearRect(0, offset, w, bank);
      ctx.globalAlpha = 1 - next;
      ctx.drawImage(atlas, 0, 0, w, bank, 0, offset, w, bank);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = next;
      ctx.drawImage(atlas, 0, bank, w, bank, 0, offset, w, bank);
      ctx.restore();
    }
    return true;
  }

  function draw(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, stretch: number) {
    const col = Math.min(columns - 1, Math.max(0, Math.floor((x / width) * columns)));
    const row = Math.min(rows - 1, Math.max(0, Math.floor((y / height) * rows)));
    const size = r * 2.6;
    ctx.drawImage(
      atlas,
      col * tile,
      offset + row * tile,
      tile,
      tile,
      x - size / 2,
      y - (size * stretch) / 2,
      size,
      size * stretch
    );
  }
  return { draw, relight };
}

function bake(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement,
  bounds: DOMRect,
  source: DOMRect,
  dark: boolean,
  lensLight: RainLighting['lensLight']
) {
  // Project the visible glass onto the photo once per resize.
  for (let col = 0; col < columns; col++) {
    for (let row = 0; row < rows; row++) {
      const u = (col + 0.5) / columns,
        v = (row + 0.5) / rows;
      const x =
        ((bounds.left - source.left + u * bounds.width) / source.width) * photo.naturalWidth;
      const y =
        ((bounds.top - source.top + v * bounds.height) / source.height) * photo.naturalHeight;
      ctx.save();
      ctx.translate((col + 0.5) * tile, (dark ? bank : 0) + (row + 0.5) * tile);
      paintLens(ctx, photo, x, y, dark, lensLight);
      ctx.restore();
    }
  }
}

function paintLens(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement,
  x: number,
  y: number,
  dark: boolean,
  lensLight: RainLighting['lensLight']
) {
  const {
    rim: tint,
    glint,
    strength,
  } = lensLight?.(x, y, photo, dark) ?? { rim: '#a4e9ed', glint: '#eefaff', strength: 0 };
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.bezierCurveTo(19, -18, 23, 14, 6, 18);
  ctx.bezierCurveTo(-18, 25, -21, -15, 0, -19);
  ctx.closePath();
  ctx.shadowColor = '#000b';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#03131c';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  ctx.clip();
  ctx.scale(-1, -1);
  ctx.drawImage(photo, x - 110, y - 100, 220, 200, -20, -20, 40, 40);
  ctx.restore();
  const rim = ctx.createRadialGradient(0, -6, 4, 0, 0, 20);
  rim.addColorStop(0, '#03152244');
  rim.addColorStop(0.58, '#00101894');
  rim.addColorStop(0.85, tint + (dark ? 'b0' : '88'));
  rim.addColorStop(1, '#000b');
  ctx.fillStyle = rim;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#001116bd';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 1, 13, 14, 0, 0.58, 2.1);
  ctx.strokeStyle = tint;
  ctx.lineWidth = dark ? 3.8 : 3 + strength * 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-5, -10, 3, 5, 0.65, 0, Math.PI * 2);
  ctx.fillStyle = glint;
  ctx.fill();
  if (strength > 0) {
    ctx.globalAlpha = strength;
    ctx.beginPath();
    ctx.arc(6, 7, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffb54a';
    ctx.fill();
  }
}
