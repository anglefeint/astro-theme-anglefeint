import { advanceTrail, paintTail } from './trail.js';
import { glyphPadding } from './glyph-padding.js';
import { fastUnit, randomIndex } from '../../utils/random/index.js';
import { MATRIX_CHARACTERS as chars, MATRIX_CODE_FONT as matrixFont } from './glyphs.js';
import { createHeadGlyphCache } from './head-glyph-cache.js';
import { createGlyphBounds, glyphIntersectsViewport } from './glyph-bounds.js';
const instances = new WeakMap();

/**
 * Mount a paused renderer on the supplied canvas. The caller owns start/pause/dispose.
 * Element sizing uses the canvas CSS box; viewport sizing preserves full-screen effects.
 */
export function mountMatrixRain(canvas, { fps = 45, sizing = 'element', onPointerMove } = {}) {
  const MAX_DPR = 2;

  if (!(canvas instanceof HTMLCanvasElement)) return;
  if (instances.has(canvas)) return instances.get(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const heads = createHeadGlyphCache({
    characters: chars,
    fontFamily: matrixFont,
    fonts: document.fonts,
  });

  let animationId = 0;
  let running = false;
  let disposed = false;
  const listeners = new AbortController();
  const glyphBounds = createGlyphBounds(chars);
  document.fonts?.addEventListener?.('loading', glyphBounds.clear, { signal: listeners.signal });
  document.fonts?.addEventListener?.('loadingdone', glyphBounds.clear, {
    signal: listeners.signal,
  });
  const frames = new Set();
  let lastTime = 0;
  let lastFrameTime = 0;
  const cols = [];
  const headStyles = [];
  const fontSize = 22;
  const speed = 80;
  const fpsInput = Number(fps);
  const matrixFps = Number.isFinite(fpsInput) ? Math.min(60, Math.max(15, fpsInput)) : 45;
  const frameIntervalMs = 1000 / matrixFps;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  function randomChar() {
    return chars[randomIndex(chars.length, fastUnit)];
  }

  function resize() {
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    const rect = sizing === 'viewport' ? null : canvas.getBoundingClientRect();
    const w = rect ? rect.width : window.innerWidth;
    const h = rect ? rect.height : window.innerHeight;
    if (!w || !h || (w === width && h === height && dpr === pixelRatio)) return;
    const rebuild = w !== width;
    const densityChanged = dpr !== pixelRatio;
    width = w;
    height = h;
    pixelRatio = dpr;
    const pixelsX = Math.round(width * dpr);
    const pixelsY = Math.round(height * dpr);
    if (canvas.width !== pixelsX) canvas.width = pixelsX;
    if (canvas.height !== pixelsY) canvas.height = pixelsY;
    if (sizing === 'viewport') {
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Browser chrome and DPR changes need a fresh surface, not a new rain pattern.
    if (!rebuild) {
      if (densityChanged) heads.configure(headStyles, dpr);
      return;
    }
    cols.length = 0;
    headStyles.length = 0;
    const layers = [
      { size: 13, spacing: 17, brightness: 0.32, velocity: 0.48, glow: 2 },
      { size: fontSize, spacing: fontSize, brightness: 1, velocity: 1, glow: 8 },
      { size: 32, spacing: 135, brightness: 0.85, velocity: 1.35, glow: 12 },
    ];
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
    heads.configure(headStyles, dpr);
  }

  let resizePending = false;
  const scheduleResize = () => {
    resizePending = true;
  };
  function draw(now) {
    animationId = 0;
    if (!running || disposed) return;
    if (lastFrameTime && now - lastFrameTime < frameIntervalMs) {
      animationId = window.requestAnimationFrame(draw);
      return;
    }
    // A backing resize erases the canvas. Commit only on a frame that paints.
    if (resizePending) {
      resizePending = false;
      resize();
    }
    lastFrameTime = now;
    const elapsed = lastTime ? Math.min(now - lastTime, 80) / 1000 : 0;
    const dt = elapsed * 5;
    lastTime = now;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
    ctx.shadowColor = '#50ff90';
    let activeFont, bounds;
    const loaded = document.fonts?.status === 'loaded';
    const pad = glyphPadding(0) / pixelRatio;

    for (let i = 0; i < cols.length; i += 1) {
      const col = cols[i];
      const x = col.x;
      if (activeFont !== col.font) {
        ctx.font = col.font;
        activeFont = col.font;
        bounds = loaded ? glyphBounds.measure(ctx, col.font) : null;
      }

      advanceTrail(col, dt, randomChar);
      paintTail(ctx, col, bounds, width, height, pad);
      const head = col.drops[0];
      if (
        glyphIntersectsViewport(bounds, x, head.y, width, height, col.glow, pixelRatio) &&
        !heads.draw(ctx, head.c, x, head.y, col.head)
      ) {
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

    frames.forEach((callback) => callback(now));
    if (running && !disposed) animationId = window.requestAnimationFrame(draw);
  }

  resize();
  const pause = () => {
    running = false;
    heads.pause();
    cancelAnimationFrame(animationId);
    animationId = 0;
  };
  const resume = () => {
    if (running || disposed) return;
    running = true;
    heads.resume();
    lastTime = 0;
    lastFrameTime = 0;
    animationId = window.requestAnimationFrame(draw);
  };
  const controller = {
    start: resume,
    resume,
    pause,
    subscribeFrame(callback) {
      frames.add(callback);
      return () => frames.delete(callback);
    },
    dispose() {
      if (disposed) return;
      pause();
      disposed = true;
      listeners.abort();
      observer?.disconnect();
      frames.clear();
      cols.length = 0;
      heads.dispose();
      glyphBounds.clear();
      canvas.width = canvas.height = 0;
      instances.delete(canvas);
    },
  };
  instances.set(canvas, controller);
  const observer = sizing === 'viewport' ? null : new ResizeObserver(scheduleResize);
  observer?.observe(canvas);
  window.addEventListener('resize', scheduleResize, { signal: listeners.signal });
  document.addEventListener(
    'mousemove',
    (event) => {
      if (!running) return;
      onPointerMove?.(event);
    },
    { signal: listeners.signal, passive: true }
  );
  return controller;
}
