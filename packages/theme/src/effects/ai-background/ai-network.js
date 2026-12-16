import { prepareEdge, paintEdges } from './network-paint.js';
import { createLcg } from '../../utils/random/index.js';
import { createEffectScope } from '../../scripts/effects/lifecycle.js';
import { AI_NETWORK_PALETTE as palette } from './ai-network-palette.js';
const instances = new WeakMap();

const MAX_DPR = 2;
export function mountAiNetwork(
  canvas,
  {
    reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches,
    observeResize = true,
  } = {}
) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    return () => {};
  }
  if (instances.has(canvas)) {
    return instances.get(canvas);
  }
  const scope = createEffectScope('network-canvas');
  scope.add(() => instances.delete(canvas));
  try {
    mount(canvas, reducedMotion, scope, observeResize);
  } catch (error) {
    scope.dispose();
    throw error;
  }
  instances.set(canvas, scope.dispose);
  return scope.dispose;
}

function mount(canvas, prefersReducedMotion, scope, observeResize) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  let rafId = 0;
  let start = 0;
  let last = 0;
  const fps = prefersReducedMotion ? 1 : 30;
  const frameMs = 1000 / fps;

  const surface = createSurface(canvas, ctx);

  function render(ts) {
    if (!start) {
      start = ts;
    }
    if (!prefersReducedMotion && ts - last < frameMs) {
      rafId = scope.requestAnimationFrame(render);
      return;
    }

    last = ts;
    const t = (ts - start) * 0.001;
    ctx.clearRect(0, 0, surface.width, surface.height);

    const { edges, points } = surface.graph;
    paintEdges(ctx, edges, t, prefersReducedMotion);

    for (let j = 0; j < points.length; j++) {
      const p = points[j];
      const pulse = prefersReducedMotion ? 1 : 1 + 0.18 * Math.sin(t * 1.5 + p.p);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Reuse the existing graph and frame loop; at most six signal paths.
    if (!prefersReducedMotion && edges.length) {
      paintSignals(ctx, edges, t);
    }

    if (!prefersReducedMotion) {
      rafId = scope.requestAnimationFrame(render);
    }
  }

  function stop() {
    if (!rafId) {
      return;
    }
    scope.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  surface.resize();
  render(performance.now());

  function onResize() {
    if (scope.disposed) {
      return;
    }
    if (surface.resize() && prefersReducedMotion) {
      render(performance.now());
    }
  }
  scope.listen(window, 'resize', onResize, { passive: true });
  if (observeResize) {
    const observer = new ResizeObserver(onResize);
    observer.observe(canvas);
    scope.add(() => observer.disconnect());
  }
  scope.listen(document, 'visibilitychange', function () {
    if (prefersReducedMotion) {
      return;
    }
    if (document.hidden) {
      stop();
    } else if (!rafId) {
      rafId = scope.requestAnimationFrame(render);
    }
  });
  scope.add(() => {
    stop();
    canvas.height = 0;
    canvas.width = 0;
  });
}

function createGraph(w, h) {
  const rand = createLcg(0xa13f09);
  const count = Math.max(20, Math.min(36, Math.round((w * h) / 32000)));
  const connectDist = Math.min(160, Math.max(90, Math.min(w, h) * 0.18));
  const maxEdges = 120;
  const points = [];

  for (let i = 0; i < count; i++) {
    points.push({
      x: 20 + rand() * Math.max(20, w - 40),
      y: 20 + rand() * Math.max(20, h - 40),
      r: 1 + rand() * 1.6,
      p: rand() * Math.PI * 2,
      color: 'rgba(' + palette.point + ',' + (0.58 * (0.5 + rand() * 0.5)).toFixed(3) + ')',
    });
  }

  const edges = [];
  for (let a = 0; a < points.length; a++) {
    for (let b = a + 1; b < points.length; b++) {
      if (edges.length >= maxEdges) {
        break;
      }
      const dx = points[a].x - points[b].x;
      const dy = points[a].y - points[b].y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < connectDist) {
        edges.push(prepareEdge(points[a], points[b], d / connectDist));
      }
    }
    if (edges.length >= maxEdges) {
      break;
    }
  }

  return { points, edges };
}
function paintSignals(ctx, edges, t) {
  const signalCount = Math.min(6, edges.length);
  for (let s = 0; s < signalCount; s++) {
    const phase = t * 0.42 + s * 0.73;
    const cycle = Math.floor(phase);
    const progress = phase - cycle;
    const edge = edges[(cycle + Math.floor((s * edges.length) / signalCount)) % edges.length];
    const from = edge.from;
    const to = edge.to;
    if (progress < 0.8) {
      const travel = progress / 0.8;
      const tail = Math.max(0, travel - 0.18);
      ctx.strokeStyle = 'rgba(' + palette.signal + ',0.8)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(from.x + (to.x - from.x) * tail, from.y + (to.y - from.y) * tail);
      ctx.lineTo(from.x + (to.x - from.x) * travel, from.y + (to.y - from.y) * travel);
      ctx.stroke();
      ctx.fillStyle = palette.head;
      ctx.beginPath();
      ctx.arc(
        from.x + (to.x - from.x) * travel,
        from.y + (to.y - from.y) * travel,
        2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else {
      const arrival = (progress - 0.8) / 0.2;
      ctx.strokeStyle = 'rgba(' + palette.signal + ',' + (0.8 * (1 - arrival)).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(to.x, to.y, 3 + arrival * 11, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function createSurface(canvas, ctx) {
  let graph = { points: [], edges: [] };
  let width = 0;
  let height = 0;
  let pixelRatio = 0;

  function resize() {
    // CSS drift transforms must not feed back into the graph's layout dimensions.
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    if (w <= 0 || h <= 0) {
      return false;
    }
    if (width === w && height === h && pixelRatio === dpr) {
      return false;
    }
    const geometryChanged = width !== w || height !== h;
    width = w;
    height = h;
    pixelRatio = dpr;
    const backingWidth = Math.max(2, Math.round(w * dpr));
    const backingHeight = Math.max(2, Math.round(h * dpr));
    if (canvas.width !== backingWidth) {
      canvas.width = backingWidth;
    }
    if (canvas.height !== backingHeight) {
      canvas.height = backingHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!geometryChanged) {
      return true;
    }

    graph = createGraph(w, h);
    return true;
  }
  return {
    resize,
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    get graph() {
      return graph;
    },
  };
}
