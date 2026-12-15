import { fastUnit } from '../../utils/random/index.js';
import { sampleRabbitSilhouette } from './rabbit-silhouette.js';

// The owner supplies both the trigger and the visual; no homepage selectors/configuration.
const instances = new WeakMap();
export function mountWhiteRabbit(trigger, element, { mode = 'scatter' } = {}) {
  if (!(trigger instanceof HTMLElement) || !(element instanceof HTMLElement)) return;
  if (instances.has(element)) return instances.get(element);
  const canvas = element.querySelector('canvas');
  const icon = element.querySelector('svg');
  if (!canvas || !icon) return;
  let ctx;
  let unavailable = false;
  let sampledPath;
  const scan = mode === 'scan';
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let paused = false,
    disposed = false;
  let frame = 0;
  let start = 0;
  let last = 0;
  let hovering = false;
  let focused = false;
  let active = false;
  let width = 0;
  let height = 0;
  let particles = [];
  let dirty = false;
  const stop = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (element.dataset.decoding !== undefined) element.removeAttribute('data-decoding');
    if (dirty) {
      ctx.clearRect(0, 0, width, height);
      dirty = false;
    }
  };
  function prepare() {
    if (unavailable) return false;
    const rect = icon.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return false;
    if (!ctx) {
      ctx = canvas.getContext('2d');
      if (!ctx) {
        unavailable = true;
        return false;
      }
    }
    width = rect.width;
    height = rect.height;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const backingWidth = Math.round(width * dpr);
    const backingHeight = Math.round(height * dpr);
    if (canvas.width !== backingWidth) canvas.width = backingWidth;
    if (canvas.height !== backingHeight) canvas.height = backingHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const path = icon.querySelector('path')?.getAttribute('d');
    if (!path) return false;
    if (sampledPath !== path) {
      particles = sampleRabbitSilhouette(ctx, new Path2D(path));
      sampledPath = path;
    }
    for (const cell of particles) {
      cell.tx = cell.u * width;
      cell.ty = cell.v * height;
      cell.x = fastUnit() * width;
      cell.y = fastUnit() * height;
      cell.seed = fastUnit() * 100;
    }
    ctx.font = `${Math.max(4, width / 4)}px ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#60ff90';
    return true;
  }
  function draw(now) {
    frame = 0;
    if (paused || disposed) return;
    const elapsed = now - start;
    if (elapsed >= 1000) {
      stop();
      return;
    }
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 30) return;
    last = now;
    const p = elapsed / 1000;
    const settle = Math.max(0, (p - 0.55) / 0.45);
    const baseEase = settle * settle * (3 - 2 * settle);
    ctx.clearRect(0, 0, width, height);
    dirty = true;
    const phaseBase = now / 180;
    for (const cell of particles) {
      let ease = baseEase;
      if (scan) {
        const local = Math.max(0, Math.min(1, (p - (cell.tx / width) * 0.65) / 0.25));
        ease = local * local * (3 - 2 * local);
      }
      const phase = phaseBase + cell.seed;
      const sine = Math.sin(phase);
      let x = cell.x;
      let y = cell.y;
      if (mode === 'scatter') {
        x += sine * width * 0.18;
        y += Math.cos(phase * 0.8) * height * 0.16;
      } else if (mode === 'rain') {
        x = cell.tx;
        y = (cell.y + elapsed * (0.035 + cell.seed * 0.0004)) % height;
        ctx.fillStyle = 'rgba(50,255,120,0.15)';
        ctx.fillText('0', x, y - height * 0.18);
      } else if (scan) {
        x = cell.tx + sine * width * 0.1;
        y = cell.ty;
      } else {
        const slice = (Math.floor(elapsed / 90 + cell.seed) % 3) - 1;
        x = cell.tx + slice * width * 0.3;
        y = cell.ty + sine * height * 0.08;
      }
      x = x * (1 - ease) + cell.tx * ease;
      y = y * (1 - ease) + cell.ty * ease;
      const bright = sine > 0.65;
      ctx.fillStyle = bright ? 'rgba(220,255,235,0.95)' : 'rgba(85,255,140,0.7)';
      ctx.shadowBlur = bright ? 3 : 0;
      ctx.fillText(
        String(Math.floor(elapsed / 70 + cell.seed) % 2),
        Math.max(2, Math.min(width - 2, x)),
        Math.max(2, Math.min(height - 2, y))
      );
    }
    ctx.shadowBlur = 0;
    if (mode === 'scan' && p < 0.9) {
      const x = (p / 0.9) * width;
      ctx.strokeStyle = 'rgba(225,255,235,0.9)';
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }
  const update = () => {
    const next = hovering || focused;
    if (next && !active && !paused && !disposed && !reduced.matches && !document.hidden) {
      if (!prepare()) return;
      element.dataset.decoding = 'true';
      start = performance.now();
      last = 0;
      frame = requestAnimationFrame(draw);
    } else if (!next || paused || disposed || reduced.matches || document.hidden) stop();
    active = next && !paused && !reduced.matches;
  };
  trigger.addEventListener(
    'pointerenter',
    (event) => {
      if (fine.matches && event.pointerType !== 'touch') {
        hovering = true;
        update();
      }
    },
    options
  );
  trigger.addEventListener(
    'pointerleave',
    () => {
      hovering = false;
      update();
    },
    options
  );
  trigger.addEventListener(
    'focusin',
    () => {
      focused = true;
      update();
    },
    options
  );
  trigger.addEventListener(
    'focusout',
    (event) => {
      if (!trigger.contains(event.relatedTarget)) {
        focused = false;
        update();
      }
    },
    options
  );
  const reset = () => {
    stop();
    active = false;
    hovering = false;
  };
  const resume = () => {
    if (disposed) return;
    paused = false;
    focused = trigger.contains(document.activeElement);
    update();
  };
  const controller = {
    start: resume,
    resume,
    reset,
    pause() {
      paused = true;
      reset();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      reset();
      listeners.abort();
      particles = [];
      sampledPath = undefined;
      if (canvas.width) canvas.width = 0;
      if (canvas.height) canvas.height = 0;
      ctx = undefined;
      instances.delete(element);
    },
  };
  instances.set(element, controller);
  return controller;
}
