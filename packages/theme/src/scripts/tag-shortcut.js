import { selectVisualVariant } from '../utils/visual-variant.js';
import { applyNeonVariant, NEON_COLOR_COUNT } from './effects/neon-palette.js';

const instances = new WeakMap();

export function mountTagShortcut(link) {
  if (instances.has(link)) return instances.get(link);
  const events = new AbortController();
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previousReady = link.getAttribute('data-color-ready');
  const previousColors = [...link.classList].filter((name) => /^neon-v\d+$/.test(name));
  link.setAttribute('data-color-ready', '');
  let current = 0,
    timer,
    suspended = false,
    visible = true,
    disposed = false;
  const change = () => {
    if (disposed) return;
    let next = selectVisualVariant({ count: current ? NEON_COLOR_COUNT - 1 : NEON_COLOR_COUNT });
    if (current && next >= current) next += 1;
    current = next;
    applyNeonVariant(link, current);
  };
  const stop = () => {
    window.clearInterval(timer);
    timer = undefined;
  };
  const sync = () => {
    stop();
    if (
      !disposed &&
      visible &&
      !suspended &&
      !document.hidden &&
      !motion.matches &&
      !link.matches(':hover, :focus-within')
    )
      timer = window.setInterval(change, 3000);
  };
  const on = (target, name, handler) =>
    target.addEventListener(name, handler, { signal: events.signal });
  const observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver((entries) => {
          if (disposed) return;
          for (const entry of entries) if (entry.target === link) visible = entry.isIntersecting;
          sync();
        })
      : undefined;
  observer?.observe(link);
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stop();
    events.abort();
    observer?.disconnect();
    for (const name of [...link.classList])
      if (/^neon-v\d+$/.test(name)) link.classList.remove(name);
    link.classList.add(...previousColors);
    if (previousReady === null) link.removeAttribute('data-color-ready');
    else link.setAttribute('data-color-ready', previousReady);
    instances.delete(link);
  };
  on(link, 'pointerenter', stop);
  on(link, 'pointerleave', sync);
  on(link, 'focusin', stop);
  on(link, 'focusout', () => queueMicrotask(sync));
  on(document, 'visibilitychange', sync);
  on(motion, 'change', sync);
  on(window, 'pagehide', (event) => {
    if (!event.persisted) dispose();
    else {
      suspended = true;
      stop();
    }
  });
  on(window, 'pageshow', () => {
    suspended = false;
    sync();
  });
  on(document, 'astro:before-swap', dispose);
  change();
  sync();
  instances.set(link, dispose);
  return dispose;
}

export function initTagShortcut() {
  const cleanups = [...document.querySelectorAll('[data-tag-shortcut]')].map(mountTagShortcut);
  return () => cleanups.forEach((dispose) => dispose());
}
