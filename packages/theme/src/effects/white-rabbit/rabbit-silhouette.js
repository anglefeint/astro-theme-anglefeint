/** Native 32×36 SVG-space samples; independent of CSS size, DPR and random animation. */
export function sampleRabbitSilhouette(ctx, path) {
  const points = [];
  ctx.save();
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = 3; y < 34; y += 4) {
      sampleRow(ctx, path, y, points);
    }
  } finally {
    ctx.restore();
  }
  return points;
}

function sampleRow(ctx, path, y, points) {
  for (let x = 3; x < 30; x += 4) {
    if (ctx.isPointInPath(path, x, y)) {
      points.push({ u: x / 32, v: y / 36 });
    }
  }
}
