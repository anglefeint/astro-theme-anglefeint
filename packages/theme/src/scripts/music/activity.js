const idleMs = 6000;

export function watchActivity(root, close, signal) {
  let timer;
  let held = false;
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  function activity() {
    clearTimeout(timer);
    if (!held) {
      timer = setTimeout(close, idleMs);
    }
  }

  const options = { signal };
  for (const type of ['click', 'input', 'scroll', 'focusin', 'wheel']) {
    root.addEventListener(type, activity, { ...options, capture: true, passive: true });
  }
  root.addEventListener(
    'pointerdown',
    () => {
      held = true;
      activity();
    },
    options
  );
  function release() {
    if (held) {
      held = false;
      activity();
    }
  }
  window.addEventListener('pointerup', release, options);
  window.addEventListener('pointercancel', release, options);
  root.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        close();
      } else {
        activity();
      }
    },
    options
  );
  activity();
}
