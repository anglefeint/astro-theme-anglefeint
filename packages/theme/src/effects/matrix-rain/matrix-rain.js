import { advanceTrail, paintColumnTail } from './trail.js';
import { glyphPadding } from './glyph-padding.js';
import { fastUnit, randomIndex } from '../../utils/random/index.js';
import { MATRIX_CHARACTERS as chars, MATRIX_CODE_FONT as matrixFont } from './glyphs.js';
import { createHeadGlyphCache } from './head-glyph-cache.js';
import { createGlyphBounds, headVisible } from './glyph-bounds.js';
const instances = new WeakMap();

const MAX_DPR = 2;

const fontSize = 22;
const speed = 80;

const layers = [
  { size: 13, spacing: 17, brightness: 0.32, velocity: 0.48, glow: 2 },
  { size: fontSize, spacing: fontSize, brightness: 1, velocity: 1, glow: 8 },
  { size: 32, spacing: 135, brightness: 0.85, velocity: 1.35, glow: 12 },
];

/**
 * Mount a paused renderer on the supplied canvas. The caller owns start/pause/dispose.
 * Element sizing uses the canvas CSS box; viewport sizing preserves full-screen effects.
 */
export function mountMatrixRain(canvas, { fps = 45, sizing = 'element', onPointerMove } = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    return;
  }
  if (instances.has(canvas)) {
    return instances.get(canvas);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const listeners = new AbortController();
  const surface = createSurface(canvas, ctx, sizing, listeners.signal);
  const { heads, glyphBounds, cols } = surface;
  const frames = new Set();

  const motion = {
    animationId: null,
    running: false,
    disposed: false,
    lastTime: 0,
    lastFrameTime: 0,
    resizePending: false,
  };

  const { draw, scheduleResize } = createLoop(surface, motion, frames, fps);
  resize(surface);
  function pause() {
    motion.running = false;
    heads.pause();
    if (motion.animationId !== null) {
      cancelAnimationFrame(motion.animationId);
    }
    motion.animationId = null;
  }
  function resume() {
    if (motion.running || motion.disposed) {
      return;
    }
    motion.running = true;
    heads.resume();
    motion.lastTime = 0;
    motion.lastFrameTime = 0;
    motion.animationId = window.requestAnimationFrame(draw);
  }
  const controller = {
    start: resume,
    resume,
    pause,
    subscribeFrame(callback) {
      frames.add(callback);
      return () => frames.delete(callback);
    },
    dispose() {
      if (motion.disposed) {
        return;
      }
      pause();
      motion.disposed = true;
      listeners.abort();
      observer?.disconnect();
      frames.clear();
      cols.length = 0;
      heads.dispose();
      glyphBounds.clear();
      canvas.width = 0;
      canvas.height = 0;
      instances.delete(canvas);
    },
  };
  instances.set(canvas, controller);

  const observer = watchSurface(surface, motion, listeners.signal, {
    scheduleResize,
    onPointerMove,
  });
  return controller;
}

function watchSurface({ canvas, sizing }, motion, signal, { scheduleResize, onPointerMove }) {
  const observer = sizing === 'viewport' ? null : new ResizeObserver(scheduleResize);
  observer?.observe(canvas);
  window.addEventListener('resize', scheduleResize, { signal });
  document.addEventListener(
    'mousemove',
    (event) => {
      if (!motion.running) {
        return;
      }
      onPointerMove?.(event);
    },
    { signal, passive: true }
  );

  return observer;
}
function createLoop(surface, motion, frames, fps) {
  const fpsInput = Number(fps);
  const matrixFps = Number.isFinite(fpsInput) ? Math.min(60, Math.max(15, fpsInput)) : 45;
  const frameIntervalMs = 1000 / matrixFps;

  function scheduleResize() {
    motion.resizePending = true;
  }
  function draw(now) {
    motion.animationId = null;
    if (!motion.running || motion.disposed) {
      return;
    }
    if (motion.lastFrameTime && now - motion.lastFrameTime < frameIntervalMs) {
      motion.animationId = window.requestAnimationFrame(draw);
      return;
    }
    // A backing resize erases the canvas. Commit only on a frame that paints.
    if (motion.resizePending) {
      motion.resizePending = false;
      resize(surface);
    }
    motion.lastFrameTime = now;
    const elapsed = motion.lastTime ? Math.min(now - motion.lastTime, 80) / 1000 : 0;
    const dt = elapsed * 5;
    motion.lastTime = now;

    paint(surface, dt);
    frames.forEach((callback) => callback(now));
    // A subscriber may have paused and resumed during this frame.
    if (motion.running && !motion.disposed && motion.animationId === null) {
      motion.animationId = window.requestAnimationFrame(draw);
    }
  }

  return { draw, scheduleResize };
}
function randomChar() {
  return chars[randomIndex(chars.length, fastUnit)];
}

function resize(surface) {
  const { canvas, sizing, heads, headStyles } = surface;
  const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
  const rect = sizing === 'viewport' ? null : canvas.getBoundingClientRect();
  const w = rect ? rect.width : window.innerWidth;
  const h = rect ? rect.height : window.innerHeight;
  if (!w || !h || (w === surface.width && h === surface.height && dpr === surface.pixelRatio)) {
    return;
  }
  const rebuild = w !== surface.width;
  const densityChanged = dpr !== surface.pixelRatio;

  surface.width = w;
  surface.height = h;
  surface.pixelRatio = dpr;
  sizeCanvas(surface, dpr);

  // Browser chrome and DPR changes need a fresh surface, not a new rain pattern.
  if (!rebuild) {
    if (densityChanged) {
      heads.configure(headStyles, dpr);
    }
    return;
  }

  rebuildColumns(surface);
  heads.configure(headStyles, dpr);
}
function sizeCanvas({ width, height, canvas, ctx, sizing }, dpr) {
  const pixelsX = Math.round(width * dpr);
  const pixelsY = Math.round(height * dpr);
  if (canvas.width !== pixelsX) {
    canvas.width = pixelsX;
  }
  if (canvas.height !== pixelsY) {
    canvas.height = pixelsY;
  }
  if (sizing === 'viewport') {
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function rebuildColumns({ width, height, cols, headStyles }) {
  cols.length = 0;
  headStyles.length = 0;

  for (const layer of layers) {
    const font = `${layer.size}px ${matrixFont}`;
    const head = {
      pixelGrid: { xStep: layer.spacing, xOffset: layer.size === 32 ? 45 : 0, yStep: layer.size },
      font,
      color: `rgba(216, 255, 229, ${Math.min(1, layer.brightness)})`,
      glow: layer.glow,
    };
    headStyles.push(head);
    const stylesByTrail = new Map();
    for (let i = 0; i < Math.ceil(width / layer.spacing); i += 1) {
      const y = fastUnit() * height;
      const row = Math.floor(y / layer.size);
      const trail = 14 + randomIndex(10, fastUnit);
      let styles = stylesByTrail.get(trail);
      if (!styles) {
        styles = Array.from({ length: trail }, (_, j) => {
          const opacity = j === 0 ? 1 : 0.2 + 0.6 * (1 - j / trail);
          const alpha = Math.min(1, opacity * layer.brightness);
          return j === 0 ? `rgba(216, 255, 229, ${alpha})` : `rgba(0, 255, 65, ${alpha})`;
        });
        stylesByTrail.set(trail, styles);
      }
      cols.push({
        ...layer,
        x: Math.round(i * layer.spacing + (layer.size === 32 ? 45 : 0)),
        font,
        head,
        styles,
        y,
        speed: speed * layer.velocity * (0.75 + fastUnit() * 0.55),
        trail,
        drops: Array.from({ length: trail }, (_, j) => ({
          y: (row - j) * layer.size,
          c: randomChar(),
        })),
      });
    }
  }
}
function paint({ ctx, cols, width, height, pixelRatio, glyphBounds, heads }, dt) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  ctx.shadowColor = '#50ff90';
  let activeFont, bounds;
  const loaded = document.fonts?.status === 'loaded';
  const viewport = { width, height, dpr: pixelRatio, pad: glyphPadding(0) / pixelRatio };

  for (let i = 0; i < cols.length; i += 1) {
    const col = cols[i];
    const x = col.x;
    if (activeFont !== col.font) {
      ctx.font = col.font;
      activeFont = col.font;
      bounds = loaded ? glyphBounds.measure(ctx, col.font) : null;
    }

    advanceTrail(col, dt, randomChar);
    paintColumnTail(ctx, col, bounds, viewport);
    const head = col.drops[0];
    if (headVisible(bounds, col, head.y, viewport) && !heads.drawHead(ctx, head, col)) {
      ctx.fillStyle = col.styles[0];
      ctx.shadowBlur = col.glow;
      ctx.fillText(head.c, x, head.y);
      ctx.shadowBlur = 0;
    }

    if (col.y > height && fastUnit() > 0.975) {
      col.y = 0;
      col.drops = [{ y: 0, c: randomChar() }];
    }
  }
}

function createSurface(canvas, ctx, sizing, signal) {
  const heads = createHeadGlyphCache({
    characters: chars,
    fontFamily: matrixFont,
    fonts: document.fonts,
  });

  const glyphBounds = createGlyphBounds(chars);
  document.fonts?.addEventListener?.('loading', glyphBounds.clear, { signal });
  document.fonts?.addEventListener?.('loadingdone', glyphBounds.clear, {
    signal,
  });

  return {
    canvas,
    ctx,
    sizing,
    heads,
    glyphBounds,
    cols: [],
    headStyles: [],
    width: 0,
    height: 0,
    pixelRatio: 1,
  };
}
