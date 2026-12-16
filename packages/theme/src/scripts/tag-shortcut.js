import { selectVisualVariant } from '../utils/random/index.js';
import { applyNeonVariant, NEON_COLOR_COUNT } from './effects/neon-palette.js';

const instances = new WeakMap();

// Choose a stationary accent once per mount; no colour clock or visibility owner.
export function mountTagShortcut(link) {
  if (instances.has(link)) {
    return instances.get(link);
  }
  const events = new AbortController();
  const previousReady = link.getAttribute('data-color-ready');
  const previousColors = [...link.classList].filter((name) => /^neon-v\d+$/.test(name));
  link.setAttribute('data-color-ready', '');
  applyNeonVariant(link, selectVisualVariant({ count: NEON_COLOR_COUNT }));
  let disposed = false;
  function dispose() {
    if (disposed) {
      return;
    }
    disposed = true;
    events.abort();
    for (const name of [...link.classList]) {
      if (/^neon-v\d+$/.test(name)) {
        link.classList.remove(name);
      }
    }
    link.classList.add(...previousColors);
    if (previousReady === null) {
      link.removeAttribute('data-color-ready');
    } else {
      link.setAttribute('data-color-ready', previousReady);
    }
    instances.delete(link);
  }
  window.addEventListener(
    'pagehide',
    (event) => {
      if (!event.persisted) {
        dispose();
      }
    },
    { signal: events.signal }
  );
  document.addEventListener('astro:before-swap', dispose, { signal: events.signal });
  instances.set(link, dispose);
  return dispose;
}

export function initTagShortcut() {
  const cleanups = [...document.querySelectorAll('[data-tag-shortcut]')].map(mountTagShortcut);
  return () => cleanups.forEach((dispose) => dispose());
}
