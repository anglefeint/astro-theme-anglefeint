import { createEffectScope } from '../../scripts/effects/lifecycle.js';
import { AI_NETWORK_PALETTE as palette } from './ai-network-palette.js';
const instances = new WeakMap();
function mount(canvas, prefersReducedMotion, scope, observeResize) {
  if (!(canvas instanceof HTMLCanvasElement)) return;

  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var MAX_DPR = 2;
  var rafId = 0;
  var start = 0;
  var last = 0;
  var fps = prefersReducedMotion ? 1 : 30;
  var frameMs = 1000 / fps;
  var points = [];
  var edges = [];
  var width = 0;
  var height = 0;
  var pixelRatio = 0;

  function seededRandom(seed) {
    var s = seed >>> 0;
    return function () {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function resize() {
    // CSS drift transforms must not feed back into the graph's layout dimensions.
    var w = canvas.clientWidth;
    var h = canvas.clientHeight;
    var dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    if (w <= 0 || h <= 0) return false;
    if (width === w && height === h && pixelRatio === dpr) return false;
    var geometryChanged = width !== w || height !== h;
    width = w;
    height = h;
    pixelRatio = dpr;
    var backingWidth = Math.max(2, Math.round(w * dpr));
    var backingHeight = Math.max(2, Math.round(h * dpr));
    if (canvas.width !== backingWidth) canvas.width = backingWidth;
    if (canvas.height !== backingHeight) canvas.height = backingHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!geometryChanged) return true;

    var rand = seededRandom(0xa13f09);
    var count = Math.max(20, Math.min(36, Math.round((w * h) / 32000)));
    var connectDist = Math.min(160, Math.max(90, Math.min(w, h) * 0.18));
    var maxEdges = 120;
    points = [];

    for (var i = 0; i < count; i++) {
      points.push({
        x: 20 + rand() * Math.max(20, w - 40),
        y: 20 + rand() * Math.max(20, h - 40),
        r: 1 + rand() * 1.6,
        p: rand() * Math.PI * 2,
        a: 0.5 + rand() * 0.5,
      });
    }

    edges = [];
    for (var a = 0; a < points.length; a++) {
      for (var b = a + 1; b < points.length; b++) {
        if (edges.length >= maxEdges) break;
        var dx = points[a].x - points[b].x;
        var dy = points[a].y - points[b].y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < connectDist) edges.push([a, b, d / connectDist]);
      }
      if (edges.length >= maxEdges) break;
    }
    return true;
  }

  function render(ts) {
    if (!start) start = ts;
    if (!prefersReducedMotion && ts - last < frameMs) {
      rafId = scope.requestAnimationFrame(render);
      return;
    }

    last = ts;
    var t = (ts - start) * 0.001;
    var w = width;
    var h = height;
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < edges.length; i++) {
      var e = edges[i];
      var p1 = points[e[0]];
      var p2 = points[e[1]];
      var alpha = (1 - e[2]) * (prefersReducedMotion ? 0.2 : 0.18 + 0.06 * Math.sin(t * 0.9 + i));
      ctx.strokeStyle = 'rgba(' + palette.edge + ',' + Math.max(0.06, alpha).toFixed(3) + ')';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    for (var j = 0; j < points.length; j++) {
      var p = points[j];
      var pulse = prefersReducedMotion ? 1 : 1 + 0.18 * Math.sin(t * 1.5 + p.p);
      ctx.fillStyle = 'rgba(' + palette.point + ',' + (0.58 * p.a).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Reuse the existing graph and frame loop; at most six signal paths.
    if (!prefersReducedMotion && edges.length) {
      var signalCount = Math.min(6, edges.length);
      for (var s = 0; s < signalCount; s++) {
        var phase = t * 0.42 + s * 0.73;
        var cycle = Math.floor(phase);
        var progress = phase - cycle;
        var edge = edges[(cycle + Math.floor((s * edges.length) / signalCount)) % edges.length];
        var from = points[edge[0]];
        var to = points[edge[1]];
        if (progress < 0.8) {
          var travel = progress / 0.8;
          var tail = Math.max(0, travel - 0.18);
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
          var arrival = (progress - 0.8) / 0.2;
          ctx.strokeStyle = 'rgba(' + palette.signal + ',' + (0.8 * (1 - arrival)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(to.x, to.y, 3 + arrival * 11, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    if (!prefersReducedMotion) rafId = scope.requestAnimationFrame(render);
  }

  function stop() {
    if (!rafId) return;
    scope.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  resize();
  render(performance.now());

  const onResize = () => {
    if (resize() && prefersReducedMotion) render(performance.now());
  };
  scope.listen(window, 'resize', onResize, { passive: true });
  if (observeResize) {
    const observer = new ResizeObserver(onResize);
    observer.observe(canvas);
    scope.add(() => observer.disconnect());
  }
  scope.listen(document, 'visibilitychange', function () {
    if (prefersReducedMotion) return;
    if (document.hidden) stop();
    else if (!rafId) rafId = scope.requestAnimationFrame(render);
  });
  scope.add(() => {
    stop();
    canvas.width = canvas.height = 0;
  });
}

export function mountAiNetwork(
  canvas,
  {
    reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches,
    observeResize = true,
  } = {}
) {
  if (!(canvas instanceof HTMLCanvasElement)) return () => {};
  if (instances.has(canvas)) return instances.get(canvas);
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
