// Only the toggle listener exists while off. The effect owns no page state.
export function mountSpotlightToggle({ button, template, host, document: doc }) {
  if (!button || !template || !host) {
    return;
  }
  let root;
  function sync() {
    return root?.toggleAttribute('data-spotlight-paused', doc.hidden);
  }
  function close() {
    doc.removeEventListener('visibilitychange', sync);
    if (root) {
      for (const animation of root.getAnimations?.({ subtree: true }) ?? []) {
        animation.cancel();
      }
      root.remove();
      root = undefined;
    }
    button.setAttribute('aria-pressed', 'false');
  }
  function toggle() {
    if (root) {
      return close();
    }
    const candidate = template.content.firstElementChild?.cloneNode(true);
    if (!candidate) {
      return;
    }
    root = candidate;
    sync();
    host.append(root);
    doc.addEventListener('visibilitychange', sync);
    button.setAttribute('aria-pressed', 'true');
  }
  close();
  button.hidden = false;
  button.addEventListener('click', toggle);
  return () => {
    close();
    button.removeEventListener('click', toggle);
    button.hidden = true;
  };
}

export function initAboutSpotlight() {
  return mountSpotlightToggle({
    button: document.querySelector('[data-about-spotlight-toggle]'),
    template: document.querySelector('[data-about-spotlight-template]'),
    host: document.body,
    document,
  });
}
