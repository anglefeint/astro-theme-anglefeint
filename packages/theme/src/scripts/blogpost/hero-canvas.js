import { createEffectScope } from '../effects/lifecycle.js';
import { createHeroIntro } from './hero-intro.js';

export function initHeroCanvas(prefersReducedMotion) {
  const shell = document.querySelector('.hero-shell');
  const image = shell?.querySelector('.hero-base-image');
  const canvas = shell?.querySelector('.hero-canvas');
  const wrap = shell?.querySelector('.hero-canvas-wrap');
  const stack = shell?.querySelector('.hero-stack');
  if (!image || !canvas || !wrap || !stack) return;
  const scope = createEffectScope('hero');
  const playback = createEffectScope('hero-playback');
  scope.add(playback.dispose);
  let renderer,
    edge,
    frame = 0,
    previousFrame,
    elapsed = 0,
    resizeTimer = 0,
    revision = 0;
  let finished = false,
    visible = true,
    preparing = false,
    scheduled = false;
  const stop = () => {
    playback.cancelAnimationFrame(frame);
    frame = 0;
    previousFrame = undefined;
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    revision++;
    playback.dispose();
    canvas.width = canvas.height = 0;
    renderer = edge = undefined;
    wrap.classList.remove('ready');
    shell.dataset.heroState = 'steady';
  };
  const draw = (now) => {
    frame = 0;
    if (finished || document.hidden || !visible) return;
    if (previousFrame !== undefined) elapsed += (now - previousFrame) / 1000;
    previousFrame = now;
    if (!renderer.render(elapsed)) {
      finish();
      return;
    }
    frame = playback.requestAnimationFrame(draw);
  };
  const start = () => {
    if (!finished && renderer && !frame && visible && !document.hidden)
      frame = playback.requestAnimationFrame(draw);
  };
  const prepare = async (force = false) => {
    scheduled = false;
    if (finished || !image.complete || !image.naturalWidth) return;
    const ticket = ++revision;
    preparing = true;
    try {
      const sources = JSON.parse(image.dataset.edgeSources || '{}');
      const current = image.currentSrc || image.src;
      const selected = Object.entries(sources).find(
        ([src]) => new URL(src, document.baseURI).href === current
      );
      let candidate;
      if (selected) {
        const url = new URL(selected[1], document.baseURI).href;
        candidate = edge?.src === url ? edge : new Image();
        if (candidate !== edge) {
          candidate.decoding = 'async';
          candidate.fetchPriority = 'low';
          candidate.src = url;
          try {
            await candidate.decode();
          } catch {
            // The optional edge derivative must not suppress pixel reconstruction.
            candidate = undefined;
          }
        }
      }
      if (finished || ticket !== revision) return;
      if ((image.currentSrc || image.src) !== current) {
        preparing = false;
        void prepare();
        return;
      }
      edge = candidate;
      if (!renderer) {
        renderer = createHeroIntro(canvas);
        if (!renderer) {
          finish();
          return;
        }
        const owned = renderer;
        playback.add(() => owned.dispose());
      }
      renderer.prepare(
        image,
        stack.getBoundingClientRect(),
        window.devicePixelRatio,
        edge,
        force === true
      );
      shell.dataset.heroState = 'intro';
      wrap.classList.add('ready');
      preparing = false;
      start();
    } catch {
      // Canvas/geometry failures keep the ordinary image, never client pixel analysis.
      finish();
    }
  };
  const schedule = () => {
    if (finished || preparing || scheduled || !visible || document.hidden) return;
    scheduled = true;
    if (typeof window.requestIdleCallback === 'function')
      playback.requestIdleCallback(prepare, { timeout: 1200 });
    else playback.setTimeout(prepare, 180);
  };
  const sync = () => {
    shell.dataset.heroPaused = String(document.hidden || !visible);
    if (document.hidden || !visible) stop();
    else if (renderer) start();
    else schedule();
  };
  scope.listen(document, 'visibilitychange', sync);
  scope.listen(image, 'load', () => {
    if (renderer) void prepare(true);
    else schedule();
  });
  scope.listen(image, 'error', finish);
  scope.listen(
    window,
    'resize',
    () => {
      if (!renderer || finished) return;
      playback.clearTimeout(resizeTimer);
      resizeTimer = playback.setTimeout(prepare, 180);
    },
    { passive: true }
  );
  if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? visible;
        sync();
      },
      { threshold: 0.02 }
    );
    observer.observe(shell);
    scope.add(() => observer.disconnect());
  }
  scope.add(() => {
    finish();
    delete shell.dataset.heroState;
    delete shell.dataset.heroPaused;
  });
  if (prefersReducedMotion) finish();
  else sync();
  return scope.dispose;
}
