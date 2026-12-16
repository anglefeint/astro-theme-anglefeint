import { toolFocusTarget } from './launcher.js';
let playerModule;
function loadPlayer() {
  return (playerModule ||= import('./oracle-player.js').catch((error) => {
    playerModule = undefined;
    throw error;
  }));
}

export function initOracle(load = loadPlayer) {
  const button = document.querySelector('[data-oracle]');
  if (!button) {
    return;
  }
  const listeners = new AbortController();
  let disposed = false;
  bindWarmup(button, load, listeners.signal);
  let starting = false;
  let previousPalette;
  let closePlayer;

  let restorePage;
  function close() {
    if (!closePlayer) {
      return;
    }
    const stop = closePlayer;
    closePlayer = undefined;
    try {
      stop();
    } finally {
      restorePage?.();
      restorePage = undefined;
      toolFocusTarget(button).focus({ preventScroll: true });
    }
  }
  function dismiss(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
  }
  button.addEventListener(
    'click',
    async (event) => {
      if (closePlayer || starting) {
        return;
      }
      starting = true;
      try {
        const { playPassage, randomPassagePalette, prepareFont } = await load();
        await prepareFont();
        if (disposed) {
          return;
        }
        const palette = randomPassagePalette(previousPalette);
        previousPalette = palette;
        closePlayer = playPassage({
          trigger: button,
          event,
          palette,
          explore: true,
          reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
        });
        restorePage = mountOverlayControls(dismiss);
      } catch {
        if (closePlayer) {
          close();
          return;
        }
        // Keep About usable on devices without WebGL.
        if (!disposed) {
          toolFocusTarget(button).focus({ preventScroll: true });
        }
      } finally {
        starting = false;
      }
    },
    { signal: listeners.signal }
  );
  return () => {
    disposed = true;
    listeners.abort();
    close();
  };
}

function bindWarmup(button, load, signal) {
  function warm() {
    void load()
      .then((player) => player.prepareFont())
      .catch(() => {});
  }
  button.addEventListener('pointerenter', warm, { signal, once: true });
  button.addEventListener('focus', warm, { signal, once: true });
}

function mountOverlayControls(dismiss) {
  function keyboard(event) {
    if (event.key === 'Escape') {
      dismiss(event);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const overlay = document.querySelector('.oracle-passage');
      const exit = overlay?.querySelector('.passage-exit');
      (document.activeElement === exit ? overlay : exit)?.focus();
    }
  }
  const exit = document.createElement('button');
  exit.type = 'button';
  exit.className = 'passage-exit';
  exit.textContent = '×';
  exit.setAttribute(
    'aria-label',
    document.querySelector('.hacker-modal-close')?.getAttribute('aria-label') || 'Close'
  );
  exit.addEventListener('click', dismiss);
  document.querySelector('.oracle-passage')?.append(exit);
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  const siblings = [...document.body.children]
    .filter((element) => !element.classList.contains('oracle-passage'))
    .map((element) => [element, element.inert]);
  siblings.forEach(([element]) => {
    element.inert = true;
  });
  document.addEventListener('keydown', keyboard, true);
  return () => {
    document.removeEventListener('keydown', keyboard, true);
    document.body.style.overflow = previousOverflow;
    siblings.forEach(([element, inert]) => {
      element.inert = inert;
    });
  };
}
