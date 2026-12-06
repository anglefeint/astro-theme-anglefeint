import { createEffectScope } from '../effects/lifecycle.js';
import { createHeroIntro } from './hero-intro.js';

function mount(prefersReducedMotion, scope) {
  const shell = document.querySelector('.hero-shell');
  const canvas = shell?.querySelector('.hero-canvas');
  const wrap = shell?.querySelector('.hero-canvas-wrap');
  const stack = shell?.querySelector('.hero-stack');
  const image = shell?.querySelector('.hero-base-image');
  if (!canvas || !wrap || !stack || !image) return;

  const playback = createEffectScope('hero-intro-playback');
  scope.add(playback.dispose);
  let renderer;
  let finished = false;
  let preparing = false;
  let inViewport = true;
  let frame = 0;
  let startedAt;
  let resizeTimer = 0;

  function stop() {
    if (frame) playback.cancelAnimationFrame(frame);
    frame = 0;
  }
  function finish() {
    if (finished) return;
    finished = true;
    playback.dispose();
    wrap.classList.remove('ready');
    shell.dataset.heroState = 'steady';
  }
  function render(time) {
    frame = 0;
    if (document.hidden || !inViewport || finished) return;
    startedAt ??= time;
    if (!renderer.render((time - startedAt) / 1000)) {
      finish();
      return;
    }
    frame = playback.requestAnimationFrame(render);
  }
  function start() {
    if (!finished && renderer && !frame && !document.hidden && inViewport) {
      frame = playback.requestAnimationFrame(render);
    }
  }
  function syncVisibility() {
    const paused = document.hidden || !inViewport;
    shell.dataset.heroPaused = String(paused);
    if (paused) stop();
    else start();
  }
  function updateImage(force = false) {
    try {
      renderer.prepare(image, stack.getBoundingClientRect(), window.devicePixelRatio, force);
      return true;
    } catch (error) {
      finish();
      console.warn('[hero intro] image preparation failed', error);
      return false;
    }
  }
  function prepare() {
    preparing = false;
    if (finished || !image.complete || !image.naturalWidth) return;
    try {
      renderer = createHeroIntro(canvas);
      if (!renderer) {
        finish();
        return;
      }
      playback.add(() => {
        renderer.dispose();
        renderer = undefined;
      });
      if (!updateImage(true)) return;
      shell.dataset.heroState = 'intro';
      wrap.classList.add('ready');
      start();
    } catch (error) {
      finish();
      console.warn('[hero intro] preparation failed', error);
    }
  }
  function imageReady() {
    if (finished || !image.complete || !image.naturalWidth) return;
    if (renderer) {
      updateImage(true);
      return;
    }
    if (preparing) return;
    preparing = true;
    // Let the ordinary responsive image paint first, then prepare the intro once.
    if (typeof window.requestIdleCallback === 'function') {
      playback.requestIdleCallback(prepare, { timeout: 1200 });
    } else {
      const afterLoad = () => playback.setTimeout(prepare, 180);
      if (document.readyState === 'complete') afterLoad();
      else playback.listen(window, 'load', afterLoad, { once: true });
    }
  }

  scope.add(() => {
    wrap.classList.remove('ready');
    delete shell.dataset.heroState;
    delete shell.dataset.heroPaused;
  });
  scope.listen(document, 'visibilitychange', syncVisibility);
  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]) return;
        inViewport = entries[0].isIntersecting;
        syncVisibility();
      },
      { threshold: 0.02 }
    );
    observer.observe(shell);
    scope.add(() => observer.disconnect());
  }
  syncVisibility();
  if (prefersReducedMotion) {
    finish();
    return;
  }
  playback.listen(image, 'load', imageReady);
  playback.listen(image, 'error', finish);
  playback.listen(
    window,
    'resize',
    () => {
      if (!renderer) return;
      if (resizeTimer) playback.clearTimeout(resizeTimer);
      resizeTimer = playback.setTimeout(() => {
        resizeTimer = 0;
        updateImage();
      }, 180);
    },
    { passive: true }
  );
  imageReady();
}

export function initHeroCanvas(prefersReducedMotion) {
  const scope = createEffectScope('hero-canvas');
  try {
    mount(prefersReducedMotion, scope);
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return scope.dispose;
}
