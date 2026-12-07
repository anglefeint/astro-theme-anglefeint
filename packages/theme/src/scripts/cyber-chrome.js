import { createEffectScope } from './effects/lifecycle.js';
import { bindCssMeasurements } from './effects/css-measurements.js';

let cleanup;
export function initCyberChrome() {
  cleanup?.();
  const main = document.querySelector('main.cyber-content');
  const header = document.querySelector('body > header');
  if (!main || !header) return;
  const scope = createEffectScope('cyber-chrome');
  const controls = main.querySelector('.blog-controls');
  const bindings = [{ source: header, target: document.body, property: '--cyber-nav-height' }];
  if (controls)
    bindings.push({ source: controls, target: document.body, property: '--blog-controls-height' });
  scope.add(bindCssMeasurements(bindings));
  scope.listen(window, 'pagehide', scope.dispose, { once: true });
  scope.listen(document, 'astro:before-swap', scope.dispose, { once: true });
  cleanup = scope.dispose;
  return scope.dispose;
}
