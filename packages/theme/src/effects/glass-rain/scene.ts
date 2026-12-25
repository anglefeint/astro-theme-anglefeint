import { createShowers } from './showers';
import { createGlass } from './glass';
import type { RainLighting } from './lighting';

const frameInterval = 1000 / 30;

export function createRain(
  root: Element,
  lighting: RainLighting,
  paintBehindRain?: (
    ctx: CanvasRenderingContext2D,
    elapsedSeconds: number,
    width: number,
    height: number
  ) => void,
  travelWind?: () => number
) {
  const canvas = root.querySelector<HTMLCanvasElement>('.motion')!;
  const beads = root.querySelector<HTMLCanvasElement>('.beads')!;
  const context = canvas.getContext('2d');
  const surface = beads.getContext('2d');
  if (!context || !surface) {
    return;
  }
  const ctx = context;
  const stationary = surface;
  const photo = lighting.lit;
  let frame = 0;
  let last = 0;
  let next = 0;
  let running = false;
  let width = 0,
    height = 0;
  let showers: ReturnType<typeof createShowers> | undefined;
  let glass: ReturnType<typeof createGlass> | undefined;
  let density = 0;
  const observer = new ResizeObserver(resize);
  photo.addEventListener('load', resize);
  function resize() {
    if (!running || !photo.naturalWidth) {
      return;
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) {
      return;
    }
    const scale = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(3200000 / (w * h)));
    if (w !== width || h !== height || density !== scale) {
      width = w;
      height = h;
      density = scale;
      sizeSurface(ctx, width, height, scale);
      sizeSurface(stationary, width, height, Math.min(1, scale));
      showers = createShowers(width, height);
      glass = createGlass(width, height, lighting, stationary);
    }
    if (!frame) {
      frame = requestAnimationFrame(draw);
    }
  }
  function draw(time: number) {
    if (!running || !showers || !glass) return;
    frame = requestAnimationFrame(draw);
    if (time < next - 1) {
      return;
    }
    const elapsedSeconds = last ? (time - last) / 1000 : 0;
    const dt = Math.min(0.065, elapsedSeconds);
    last = time;
    next = Math.max(next + frameInterval, time + frameInterval / 2);
    ctx.clearRect(0, 0, width, height);
    paintBehindRain?.(ctx, elapsedSeconds, width, height);
    const mix = lighting.sample?.() ?? 0;
    showers(ctx, dt, mix, travelWind?.());
    glass(ctx, dt, mix);
  }
  function pause() {
    running = false;
    observer.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    next = 0;
  }
  function resume() {
    if (running) {
      return;
    }
    running = true;
    observer.observe(canvas);
    resize();
  }
  function dispose() {
    pause();
    photo.removeEventListener('load', resize);
    canvas.width = beads.width = 0;
  }
  return { pause, resume, dispose };
}

function sizeSurface(ctx: CanvasRenderingContext2D, width: number, height: number, scale: number) {
  ctx.canvas.width = Math.round(width * scale);
  ctx.canvas.height = Math.round(height * scale);
  ctx.setTransform(ctx.canvas.width / width, 0, 0, ctx.canvas.height / height, 0, 0);
}
