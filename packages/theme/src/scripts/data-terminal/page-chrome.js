// Preserve the live directory, selected record and private fragment when changing language.
export function dataLocaleHref(targetHref, currentHref) {
  const target = new URL(targetHref, currentHref),
    current = new URL(currentHref);
  const marker = '/data/';
  if (
    target.origin !== current.origin ||
    !target.pathname.includes(marker) ||
    !current.pathname.includes(marker)
  )
    return target.href;
  target.pathname = target.pathname.split(marker)[0] + marker + current.pathname.split(marker)[1];
  target.search = current.search;
  target.hash = current.hash;
  return target.href;
}
export function mountDataChrome(root, location) {
  if (!root || root.dataset.languageReady) return;
  root.dataset.languageReady = 'true';
  const sync = (event) => {
    const select = event.target.closest?.('.lang-select');
    if (!select) return;
    for (const option of select.options) option.value = dataLocaleHref(option.value, location.href);
  };
  root.addEventListener('focusin', sync);
  root.addEventListener('pointerdown', sync);
  root.addEventListener('change', sync, true);
  const doc = root.ownerDocument;
  const system = doc.querySelector('[data-terminal]');
  const titleBar = system?.querySelector('.dt-header');
  const functionBar = system?.querySelector('.dt-function-bar');
  const size = () => {
    if (!system || !titleBar) return;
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
  };
  size();
  const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(size);
  for (const element of [root, titleBar, functionBar]) if (element) observer?.observe(element);
  doc.addEventListener(
    'astro:before-swap',
    () => {
      observer?.disconnect();
      root.removeEventListener('focusin', sync);
      root.removeEventListener('pointerdown', sync);
      root.removeEventListener('change', sync, true);
      delete root.dataset.languageReady;
    },
    { once: true }
  );
}
