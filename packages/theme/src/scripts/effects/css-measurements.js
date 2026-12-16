import { createEffectScope } from './lifecycle.js';
import { createFrameTask } from './frame-task.js';

// Bind supplied sources to CSS variables; selectors and page lifecycle stay with the caller.
export function bindCssMeasurements(bindings) {
  const scope = createEffectScope('CSS measurements');
  const previous = bindings.map(({ target, property }) => ({
    value: target.style.getPropertyValue(property),
    priority: target.style.getPropertyPriority(property),
  }));
  function update() {
    const rects = new Map();
    for (const { source, target, property, dimension = 'height' } of bindings) {
      if (!rects.has(source)) {
        rects.set(source, source.getBoundingClientRect());
      }
      const value = `${rects.get(source)[dimension]}px`;
      if (target.style.getPropertyValue(property) !== value) {
        target.style.setProperty(property, value);
      }
    }
  }
  const task = createFrameTask(update);
  const observer = new ResizeObserver(() => task.schedule());
  for (const source of new Set(bindings.map((binding) => binding.source))) {
    observer.observe(source);
  }
  scope.listen(window, 'resize', () => task.schedule(), { passive: true });
  scope.listen(window, 'pageshow', () => task.schedule());
  scope.add(() => {
    task.dispose();
    observer.disconnect();
    bindings.forEach(({ target, property }, index) => {
      const { value, priority } = previous[index];
      if (value) {
        target.style.setProperty(property, value, priority);
      } else {
        target.style.removeProperty(property);
      }
    });
  });
  update();
  return scope.dispose;
}
