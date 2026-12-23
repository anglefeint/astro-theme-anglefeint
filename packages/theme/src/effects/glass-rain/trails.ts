// Pre-render tapered wet streaks. Their width and length follow the moving bead.
export function createTrails() {
  const cool = makeTrail('#96f2ff');
  const warm = makeTrail('#ffd397');
  return function draw(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    length: number,
    warmth: number
  ) {
    if (length < 2) {
      return;
    }
    if (warmth === 0) {
      ctx.drawImage(cool, x - width / 2, y - length, width, length);
      return;
    }
    const alpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha * (1 - warmth);
    ctx.drawImage(cool, x - width / 2, y - length, width, length);
    ctx.globalAlpha = alpha * warmth;
    ctx.drawImage(warm, x - width / 2, y - length, width, length);
    ctx.globalAlpha = alpha;
  };
}

function makeTrail(tint: string) {
  const sprite = document.createElement('canvas');
  sprite.width = 24;
  sprite.height = 160;
  const ctx = sprite.getContext('2d')!;
  const light = ctx.createLinearGradient(0, 0, 0, 160);
  light.addColorStop(0, tint + '00');
  light.addColorStop(0.65, tint + '38');
  light.addColorStop(1, tint + '98');
  ctx.strokeStyle = light;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.bezierCurveTo(4, 48, 18, 112, 8, 160);
  ctx.lineTo(17, 160);
  ctx.bezierCurveTo(21, 112, 7, 48, 12, 0);
  ctx.fillStyle = '#03192238';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.stroke();
  return sprite;
}
