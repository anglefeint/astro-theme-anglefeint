import { createEffectScope, mountOptionalEffect } from './effects/lifecycle.js';
import { initTerminalBackground } from './about/background.js';
import { initAboutInteractions } from './about/interactions.js';
import { initAboutModals } from './about/modals.js';
import { initAboutDecorations } from './about/decorations.js';
import { initAboutReadingUi } from './about/reading-ui.js';
import { isReducedMotion, readAboutRuntimeConfig } from './about/runtime.js';
import { initAboutSpotlight } from './about/spotlight.js';
import { initOracle } from './about/oracle.js';
import { createDecoderClock } from './decoder/clock.js';
import { initAboutLauncher } from './about/launcher.js';
import { initAboutWindow } from './about/window.js';

let disposeAbout;
export function initAboutEffects() {
  disposeAbout?.();
  const runtimeConfig = readAboutRuntimeConfig();
  const reduced = isReducedMotion();
  const decoderClock = createDecoderClock();
  const scope = createEffectScope('about');

  function mount(label, init) {
    return mountOptionalEffect(scope, label, init);
  }
  const listeners = new AbortController();
  let disposed = false;

  function dispose() {
    if (disposed) {
      return;
    }
    disposed = true;
    listeners.abort();
    scope.dispose();
    if (disposeAbout === dispose) {
      disposeAbout = undefined;
    }
  }
  disposeAbout = dispose;
  scope.add(() => decoderClock.dispose());
  const aboutWindow = initAboutWindow();
  scope.add(() => aboutWindow.dispose());
  mount('initTerminalBackground', () =>
    initTerminalBackground(runtimeConfig, reduced, aboutWindow)
  );
  mount('initAboutReadingUi', () => initAboutReadingUi(runtimeConfig, reduced));
  mount('initAboutModals', () => initAboutModals(runtimeConfig, reduced, decoderClock));
  mount('initAboutInteractions', () => initAboutInteractions(reduced));
  mount('initAboutLauncher', initAboutLauncher);
  mount('initAboutSpotlight', initAboutSpotlight);
  mount('initOracle', () => initOracle());
  mount('initAboutDecorations', initAboutDecorations);
  window.addEventListener('pagehide', dispose, { signal: listeners.signal });
  document.addEventListener('astro:before-swap', dispose, { signal: listeners.signal });
  return dispose;
}
// A bfcache restoration does not execute the page script again.
window.addEventListener('pageshow', (event) => {
  if (event.persisted && document.querySelector('.about-shell')) {
    initAboutEffects();
  }
});
