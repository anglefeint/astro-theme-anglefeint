import { createEffectScope } from './effects/lifecycle.js';
import { bindCssMeasurements } from './effects/css-measurements.js';

let cleanup;
// Sources and variables belong to this page; the binding owns only measurement work.
export function initFragmentsChrome() {
  cleanup?.();
  const feed = document.querySelector('[data-fragments]');
  const heading = feed?.querySelector('.fragments-heading');
  const header = document.querySelector('body > header');
  if (!feed || !heading || !header) {
    return;
  }
  const scope = createEffectScope('fragments-chrome');
  scope.add(
    bindCssMeasurements([
      { source: header, target: document.body, property: '--fragments-nav-height' },
      { source: heading, target: feed, property: '--fragments-title-height' },
    ])
  );
  scope.listen(document, 'astro:before-swap', scope.dispose, { once: true });
  scope.listen(window, 'pagehide', scope.dispose, { once: true });
  cleanup = scope.dispose;
  return scope.dispose;
}
