import { fastUnit } from '../../utils/random/index.js';
import { createLensAtlas } from './lens';
import { createBeads } from './beads';
import { createTrails } from './trails';
import type { RainLighting } from './lighting';

interface Runner {
  x: number;
  y: number;
  r: number;
  stretch: number;
  speed: number;
  pause: number;
  phase: number;
  trail: number;
}

export function createGlass(
  width: number,
  height: number,
  light: RainLighting,
  surface: CanvasRenderingContext2D
) {
  const lens = createLensAtlas(light, width, height, surface.canvas);
  const area = (width * height) / 1e6;
  const { collect, repaint } = createBeads(surface, width, height, lens.draw);
  const drawTrail = createTrails();
  const runners = Array.from({ length: Math.min(32, Math.ceil(area * 19)) }, () =>
    newRunner(width, height)
  );
  return function paint(ctx: CanvasRenderingContext2D, dt: number, mix: number) {
    if (lens.relight(mix)) {
      repaint();
    }
    ctx.save();
    ctx.globalAlpha = 0.86 + mix * 0.12;
    for (const drop of runners) {
      advance(drop, dt, collect);
      if (drop.y - drop.trail > height) {
        Object.assign(drop, newRunner(width, 0));
      }
      const warmth = (1 - mix) * (light.warmth?.(drop.x, drop.y, width, height) ?? 0);
      drawTrail(ctx, drop.x, drop.y, drop.r * 1.7, drop.trail, warmth);
      lens.draw(ctx, drop.x, drop.y, drop.r, drop.stretch);
    }
    ctx.restore();
  };
}

function newRunner(width: number, height: number): Runner {
  return {
    x: fastUnit() * width,
    y: fastUnit() * height,
    r: 2.7 + fastUnit() * 2.5,
    stretch: 1.3,
    speed: 12 + fastUnit() * 46,
    pause: fastUnit() * 0.5,
    phase: fastUnit() * 6.28,
    trail: 0,
  };
}

function advance(drop: Runner, dt: number, collect: ReturnType<typeof createBeads>['collect']) {
  const resting = drop.pause > 0;
  const target = resting ? 0 : drop.r * 10;
  drop.speed += (target - drop.speed) * Math.min(1, dt * (resting ? 12 : 3));
  drop.stretch += (1.12 + drop.speed / 105 - drop.stretch) * Math.min(1, dt * 9);
  if (resting) {
    drop.pause -= dt;
  } else if (fastUnit() < dt * 0.42) {
    drop.pause = 0.3 + fastUnit() * 1.7;
  }
  const travel = drop.speed * dt;
  drop.trail = Math.min(120, Math.max(0, drop.trail + travel - dt * 13));
  if (travel < 0.01) {
    return;
  }
  drop.y += travel;
  drop.x += Math.sin(drop.y * 0.055 + drop.phase) * travel * 0.07;
  const volume = collect(drop);
  if (volume) {
    drop.r = Math.min(6.5, Math.cbrt(drop.r ** 3 + volume));
    drop.speed = Math.min(130, drop.speed + 12 * Math.cbrt(volume));
    drop.pause = 0;
  }
}
