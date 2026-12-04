import { createEffectScope } from './effects/lifecycle.js';

let cleanup;
export function initCyberChrome() {
  cleanup?.();
  const main = document.querySelector('main.cyber-content');
  const header = document.querySelector('body > header');
  // Fragments already owns its navigation and sticky-title offsets.
  if (!main || !header || main.querySelector('[data-fragments]')) return;
  const scope = createEffectScope('cyber-chrome');
  const controls = main.querySelector('.blog-controls');
  const update = () => {
    document.body.style.setProperty(
      '--cyber-nav-height',
      `${header.getBoundingClientRect().height}px`
    );
    if (controls) {
      document.body.style.setProperty(
        '--blog-controls-height',
        `${controls.getBoundingClientRect().height}px`
      );
    }
  };
  const observer = new ResizeObserver(update);
  observer.observe(header);
  if (controls) observer.observe(controls);
  scope.listen(window, 'pageshow', update);
  scope.listen(window, 'pagehide', scope.dispose, { once: true });
  scope.listen(document, 'astro:before-swap', scope.dispose, { once: true });
  scope.add(() => {
    observer.disconnect();
    document.body.style.removeProperty('--cyber-nav-height');
    document.body.style.removeProperty('--blog-controls-height');
  });
  update();
  cleanup = scope.dispose;
  return scope.dispose;
}
