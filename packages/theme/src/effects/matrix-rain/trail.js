// The newest glyph is always at index 0. Recycle the oldest slot as rows advance.
export function advanceTrail(col, dt, randomChar) {
  const { drops, size, trail } = col;
  const previous = Math.floor(col.y / size);
  col.y += col.speed * dt;
  const current = Math.floor(col.y / size);
  for (let row = previous + 1; row <= current; row++) {
    const drop = drops.length === trail ? drops.pop() : {};
    drop.y = row * size;
    drop.c = randomChar();
    drops.unshift(drop);
  }
}

// Tail baselines are contiguous and descend by exactly one font size.
// The glowing head has different padding and is checked independently.
export function paintTail(ctx, col, bounds, ...viewport) {
  const [width, height, pad] = viewport;
  paintColumnTail(ctx, col, bounds, { width, height, pad });
}

export function paintColumnTail(ctx, col, bounds, { width, height, pad }) {
  const { drops, styles, x, size } = col;
  let last = drops.length - 1;
  let first = 1;
  if (bounds) {
    if (x + bounds.right + pad < 0 || x - bounds.left - pad > width) {
      return;
    }
    const y = drops[0].y;
    last = Math.min(last, Math.floor((y + bounds.bottom + pad) / size));
    first = Math.max(first, Math.ceil((y - bounds.top - pad - height) / size));
  }
  for (let j = last; j >= first; j--) {
    ctx.fillStyle = styles[j];
    ctx.fillText(drops[j].c, x, drops[j].y);
  }
}
