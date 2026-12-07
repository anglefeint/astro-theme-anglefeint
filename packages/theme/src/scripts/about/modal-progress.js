export function renderProgressModal(root, prefersReducedMotion = false) {
  const bar = root.querySelector('#dl-progress');
  if (!bar) return;
  const segments = Array.from({ length: 48 }, () => document.createElement('span'));
  bar.replaceChildren(...segments);
  const events = new AbortController();
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let idx = 0,
    timer = 0,
    remaining = 0,
    deadline = 0;
  let disposed = false,
    frozen = false;
  const paused = () => frozen || document.hidden || root.hidden;
  const stop = () => {
    if (timer) remaining = Math.max(0, deadline - performance.now());
    clearTimeout(timer);
    timer = 0;
  };
  const schedule = () => {
    if (disposed || paused() || timer || idx >= segments.length) return;
    deadline = performance.now() + remaining;
    timer = setTimeout(fillNext, remaining);
  };
  function fillNext() {
    timer = 0;
    if (disposed || paused() || idx >= segments.length) return;
    segments[idx++].classList.add('filled');
    if (idx < segments.length) {
      remaining = 80 + Math.random() * 60;
      schedule();
    }
  }
  const sync = () => {
    if (disposed) return;
    if (motion?.matches ?? prefersReducedMotion) {
      stop();
      while (idx < segments.length) segments[idx++].classList.add('filled');
    } else if (paused()) stop();
    else schedule();
  };
  const on = (target, name, handler) =>
    target?.addEventListener(name, handler, { signal: events.signal });
  on(document, 'visibilitychange', sync);
  on(motion, 'change', sync);
  on(window, 'pagehide', () => {
    frozen = true;
    sync();
  });
  on(window, 'pageshow', () => {
    frozen = false;
    sync();
  });
  const observer = typeof MutationObserver === 'function' ? new MutationObserver(sync) : undefined;
  observer?.observe(root, { attributes: true, attributeFilter: ['hidden'] });
  // Match the original immediate first segment; subsequent delays survive a pause.
  if (!(motion?.matches ?? prefersReducedMotion)) fillNext();
  sync();
  return () => {
    disposed = true;
    stop();
    events.abort();
    observer?.disconnect();
  };
}
