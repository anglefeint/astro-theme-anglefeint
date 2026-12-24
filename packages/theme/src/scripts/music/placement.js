// The reading surface owns its width. Only the player adapts to the remaining gutter.
export function bindDeckPlacement(root, signal, collapse) {
  const surface = document.querySelector('.ai-article > .prose, harbor-archive');
  if (!surface) {
    return;
  }

  let fitsExpanded = true;
  function measure() {
    if (root.dataset.drawer) {
      delete root.dataset.placement;
      return;
    }
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const gutter = surface.getBoundingClientRect().left - rem - 10;
    const placement = choosePlacement(gutter, rem);
    const changed = root.dataset.placement !== placement;
    if (changed) {
      root.dataset.placement = placement;
    }
    const fits = gutter >= 24 * rem + 2;
    if ((fitsExpanded || changed) && !fits) {
      collapse();
    }
    fitsExpanded = fits;
  }

  // Allow deliberate expansion until the reader resumes interacting with the page.
  function resume(event) {
    if (!fitsExpanded && !root.dataset.drawer && !root.contains(event.target)) {
      collapse();
    }
  }
  document.addEventListener('pointerdown', resume, { signal });
  document.addEventListener('focusin', resume, { signal });
  document.addEventListener('scroll', resume, { signal, passive: true });
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(surface);
  observer.observe(document.documentElement);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

function choosePlacement(gutter, rem) {
  if (gutter >= 19 * rem + 2) {
    return 'full';
  }
  if (gutter >= 104) {
    return 'capsule';
  }
  return 'vertical';
}
