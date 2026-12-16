import { AI_NETWORK_PALETTE as palette } from './ai-network-palette.js';

// Positions are fixed until the next layout change. Keep pulse and signal timing live.
export function prepareEdge(from, to, distance) {
  let path;
  if (typeof Path2D === 'function') {
    path = new Path2D();
    path.moveTo(from.x, from.y);
    path.lineTo(to.x, to.y);
  }
  return { from, to, distance, path };
}

// The original renderer quantizes edge opacity to three decimals, in [0.06, 0.24].
const tones = [];
function edgeTone(alpha) {
  const index = Math.max(60, Math.round(alpha * 1000));
  return (tones[index] ??= 'rgba(' + palette.edge + ',' + (index / 1000).toFixed(3) + ')');
}

export function paintEdges(ctx, edges, time, reduced) {
  ctx.lineWidth = 0.6;
  for (let i = 0; i < edges.length; i++) {
    const { from, to, distance, path } = edges[i];
    const pulse = reduced ? 0.2 : 0.18 + 0.06 * Math.sin(time * 0.9 + i);
    ctx.strokeStyle = edgeTone((1 - distance) * pulse);
    if (path) {
      ctx.stroke(path);
    } else {
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
  }
}
