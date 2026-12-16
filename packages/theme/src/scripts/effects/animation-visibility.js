// CSS owns the animation and its phase; this binding only pauses invisible work.
export function mountAnimationVisibility(elements, { manageLifecycle = true } = {}) {
  const nodes = [...elements];
  if (!nodes.length) {
    return { pause() {}, resume() {}, dispose() {} };
  }
  const events = new AbortController();
  const motion = manageLifecycle
    ? window.matchMedia?.('(prefers-reduced-motion: reduce)')
    : undefined;
  const previous = new Map(nodes.map((node) => [node, node.getAttribute('data-motion-paused')]));
  const visible = new Map(nodes.map((node) => [node, true]));
  let frozen = false,
    disposed = false;
  function sync() {
    if (disposed) {
      return;
    }
    for (const node of nodes) {
      const paused = frozen || document.hidden || motion?.matches || !visible.get(node);
      if (node.hasAttribute('data-motion-paused') !== Boolean(paused)) {
        if (paused) {
          node.setAttribute('data-motion-paused', '');
        } else {
          node.removeAttribute('data-motion-paused');
        }
      }
    }
  }
  const observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver((entries) => {
          if (disposed) {
            return;
          }
          for (const entry of entries) {
            visible.set(entry.target, entry.isIntersecting);
          }
          sync();
        })
      : undefined;
  for (const node of nodes) {
    observer?.observe(node);
  }
  function pause() {
    frozen = true;
    sync();
  }
  function resume() {
    frozen = false;
    sync();
  }
  function on(target, name, handler) {
    return target?.addEventListener(name, handler, { signal: events.signal });
  }
  if (manageLifecycle) {
    on(document, 'visibilitychange', sync);
    on(motion, 'change', sync);
    on(window, 'pagehide', pause);
    on(window, 'pageshow', resume);
  }
  sync();
  return {
    pause,
    resume,
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      events.abort();
      observer?.disconnect();
      restoreAttributes(previous);
      visible.clear();
      previous.clear();
    },
  };
}

function restoreAttributes(previous) {
  for (const [node, value] of previous) {
    if (value === null) {
      node.removeAttribute('data-motion-paused');
    } else {
      node.setAttribute('data-motion-paused', value);
    }
  }
}
