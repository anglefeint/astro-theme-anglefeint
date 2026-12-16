// Preserve the live directory, selected record and private fragment when changing language.
export function dataLocaleHref(targetHref, currentHref) {
  const target = new URL(targetHref, currentHref),
    current = new URL(currentHref);
  const marker = '/dldata/';
  if (
    target.origin !== current.origin ||
    !target.pathname.includes(marker) ||
    !current.pathname.includes(marker)
  ) {
    return target.href;
  }
  target.pathname = target.pathname.split(marker)[0] + marker + current.pathname.split(marker)[1];
  target.search = '';
  target.hash = current.hash;
  return target.href;
}
// The visible glass is the maximized window's boundary, including shared chrome.
export function screenInsets(rect, width, height) {
  function clamp(value, maximum) {
    return Math.max(0, Math.min(value, maximum));
  }
  return {
    top: Math.ceil(clamp(rect.top + 2, height)),
    right: Math.ceil(clamp(width - rect.right + 2, width)),
    bottom: Math.ceil(clamp(height - rect.bottom + 2, height)),
    left: Math.ceil(clamp(rect.left + 2, width)),
  };
}
export function mountDataChrome(root, location) {
  if (!root || root.dataset.languageReady) {
    return;
  }
  root.dataset.languageReady = 'true';
  function sync(event) {
    const select = event.target.closest?.('.lang-select');
    if (!select) {
      return;
    }
    for (const option of select.options) {
      option.value = dataLocaleHref(option.value, location.href);
    }
  }
  root.addEventListener('focusin', sync);
  root.addEventListener('pointerdown', sync);
  root.addEventListener('change', sync, true);
  const doc = root.ownerDocument;
  const viewport = doc.defaultView;
  const glass = viewport ? root.closest('.dt-crt-glass') : undefined;
  const system = doc.querySelector('[data-terminal]');
  const titleBar = system?.querySelector('.dt-header');
  const functionBar = system?.querySelector('.dt-function-bar');
  function size() {
    if (!system || !titleBar) {
      return;
    }
    if (glass) {
      const insets = screenInsets(
        glass.getBoundingClientRect(),
        viewport.innerWidth,
        viewport.innerHeight
      );
      for (const [edge, value] of Object.entries(insets)) {
        system.style.setProperty(`--dt-screen-${edge}`, `${value}px`);
      }
    }
    system.style.setProperty(
      '--dt-site-header-height',
      `${Math.ceil(root.getBoundingClientRect().height)}px`
    );
    system.style.setProperty(
      '--dt-safe-top',
      `${Math.ceil(titleBar.getBoundingClientRect().bottom) + 8}px`
    );
    system.style.setProperty(
      '--dt-safe-bottom',
      `${Math.ceil(functionBar?.getBoundingClientRect().height || 0) + 16}px`
    );
  }
  size();
  const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(size);
  for (const element of [root, titleBar, functionBar, glass]) {
    if (element) {
      observer?.observe(element);
    }
  }
  viewport?.addEventListener('scroll', size, { passive: true });
  viewport?.addEventListener('resize', size);
  doc.addEventListener(
    'astro:before-swap',
    () => {
      observer?.disconnect();
      viewport?.removeEventListener('scroll', size);
      viewport?.removeEventListener('resize', size);
      root.removeEventListener('focusin', sync);
      root.removeEventListener('pointerdown', sync);
      root.removeEventListener('change', sync, true);
      delete root.dataset.languageReady;
    },
    { once: true }
  );
}
