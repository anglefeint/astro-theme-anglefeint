import { fastUnit } from '../../utils/random/index.js';

const layers = [
  { density: 260, limit: 620, speed: 480, length: 16, width: 0.95, opacity: 0.41, drift: 0.052 },
  { density: 87, limit: 190, speed: 770, length: 25, width: 1.5, opacity: 0.72, drift: 0.036 },
];

export function createShowers(width: number, height: number) {
  const area = (width * height) / 1e6;
  const rain = layers.map((layer, index) => {
    const sprite = makeStreak(index === 1);
    const count = Math.min(layer.limit, Math.round(area * layer.density));
    const drops = Array.from({ length: count }, () => ({
      x: fastUnit() * width,
      y: fastUnit() * height,
      size: 0.58 + fastUnit() * 0.94,
      light: 0.45 + fastUnit() * 0.55,
    }));
    return { layer, sprite, drops };
  });
  return function paint(ctx: CanvasRenderingContext2D, dt: number, mix: number, wind = 0) {
    ctx.save();
    if (wind) ctx.transform(1, 0, wind, 1, 0, 0);
    for (const { layer, sprite, drops } of rain) {
      const opacity = layer.opacity * (1 + 0.14 * mix);
      for (const drop of drops) {
        const travel = layer.speed * (0.55 + drop.size * 0.45) * dt;
        drop.y += travel;
        drop.x += travel * (wind - layer.drift);
        if (drop.y > height + layer.length * 1.6) {
          drop.y = 0;
          drop.x = fastUnit() * width;
        }
        if (drop.x >= width) drop.x -= width;
        if (drop.x < 0) {
          drop.x += width;
        }
        const length = layer.length * drop.size;
        ctx.globalAlpha = drop.light * opacity;
        ctx.drawImage(
          sprite,
          drop.x - layer.width - wind * drop.y,
          drop.y - length,
          layer.width * 3,
          length
        );
      }
    }
    ctx.restore();
  };
}

function makeStreak(bright: boolean) {
  const sprite = document.createElement('canvas');
  sprite.width = 12;
  sprite.height = 80;
  const ctx = sprite.getContext('2d')!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 80);
  gradient.addColorStop(0, '#a4dfef00');
  gradient.addColorStop(0.7, '#b7e7f5ad');
  gradient.addColorStop(1, '#ebffff');
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(5, 75);
  ctx.stroke();
  if (bright) {
    ctx.fillStyle = '#efffff';
    ctx.beginPath();
    ctx.ellipse(5, 74, 3.6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return sprite;
}
