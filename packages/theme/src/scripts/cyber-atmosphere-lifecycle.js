import { createEffectScope } from './effects/lifecycle.js';

/** Coordinate supplied effects; selectors and scene generation stay with the caller. */
export function bindCyberAtmosphere({
  controllers,
  layers,
  spotlights,
  host,
  onDispose = () => {},
}) {
  const scope = createEffectScope('cyber-atmosphere');
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let suspended = false;
  scope.add(onDispose);
  const attributes = [
    ...layers.map((node) => [node, 'data-environment-paused']),
    ...spotlights.map((node) => [node, 'data-spotlight-paused']),
    [host, 'data-cyber-paused'],
  ];
  const previous = attributes.map(([node, name]) => node.getAttribute(name));
  scope.add(() => controllers.forEach((controller) => controller.dispose()));
  scope.add(() =>
    attributes.forEach(([node, name], index) => {
      if (previous[index] === null) {
        node.removeAttribute(name);
      } else {
        node.setAttribute(name, previous[index]);
      }
    })
  );
  function sync() {
    const paused = suspended || document.hidden || Boolean(preference?.matches);
    controllers.forEach((controller) => (paused ? controller.pause() : controller.resume()));
    attributes.forEach(([node, name]) => {
      if (paused) {
        node.setAttribute(name, '');
      } else {
        node.removeAttribute(name);
      }
    });
  }
  scope.listen(document, 'visibilitychange', sync);
  if (preference) {
    scope.listen(preference, 'change', sync);
  }
  scope.listen(window, 'pagehide', (event) => {
    if (event.persisted) {
      suspended = true;
      sync();
    } else {
      scope.dispose();
    }
  });
  scope.listen(window, 'pageshow', () => {
    suspended = false;
    sync();
  });
  scope.listen(document, 'astro:before-swap', scope.dispose);
  sync();
  return scope.dispose;
}
