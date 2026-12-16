import test from 'node:test';
import assert from 'node:assert/strict';
import { spotlightBeamGeometry } from '../packages/theme/src/effects/cyber-spotlight/beam-geometry.js';

function insidePolygon(point, polygon) {
  const cross = polygon.map(([x, y], i) => {
    const next = polygon[(i + 1) % polygon.length];
    return (next[0] - x) * (point[1] - y) - (next[1] - y) * (point[0] - x);
  });
  return cross.every((n) => n >= -1e-9) || cross.every((n) => n <= 1e-9);
}
for (const side of ['left', 'right']) {
  test(`${side} tight light preserves the old finite square sector through the sweep`, () => {
    const g = spotlightBeamGeometry(side),
      a = (g.angle * Math.PI) / 180;
    assert.ok(g.width * g.height < 0.53, 'crop cuts each old backing rectangle almost in half');
    assert.ok(g.pivot > 0 && g.pivot < 1);
    const limits = side === 'left' ? [122, 139] : [213, 230];
    // Points on both sides of the angular and square boundaries distinguish a
    // finite original beam from a longer replacement wedge.
    for (let x = -1.15; x <= 1.15; x += 0.025) {
      for (let y = -0.15; y <= 1.15; y += 0.025) {
        const degrees = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
        const original =
          (side === 'left' ? x >= -1e-9 && x <= 1 + 1e-9 : x <= 1e-9 && x >= -1 - 1e-9) &&
          y >= -1e-9 &&
          y <= 1 + 1e-9 &&
          degrees >= limits[0] &&
          degrees <= limits[1];
        const local = [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)];
        // Avoid the undefined direction of the shared origin itself.
        if (Math.hypot(x, y) < 1e-8) {
          continue;
        }
        assert.equal(insidePolygon(local, g.points), original, `${x},${y}`);
      }
    }
    for (const sweep of [-60, -50, 0, 50, 60]) {
      for (const [x, y] of g.points) {
        const theta = ((g.angle + sweep) * Math.PI) / 180;
        const world = [
          x * Math.cos(theta) - y * Math.sin(theta),
          x * Math.sin(theta) + y * Math.cos(theta),
        ];
        const originalX = x * Math.cos(a) - y * Math.sin(a),
          originalY = x * Math.sin(a) + y * Math.cos(a);
        const s = (sweep * Math.PI) / 180;
        assert.ok(Math.abs(world[0] - (originalX * Math.cos(s) - originalY * Math.sin(s))) < 1e-9);
        assert.ok(Math.abs(world[1] - (originalX * Math.sin(s) + originalY * Math.cos(s))) < 1e-9);
      }
    }
  });
}
