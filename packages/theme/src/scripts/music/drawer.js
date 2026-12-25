import { watchActivity } from './activity.js';

const modeKey = 'anglefeint-mobile-player-mode';

// The tab hides the surface only. The deck still owns audio and its Mini/Open controls.
export function bindMusicDrawer(root, viewport, deck, { on, renderCollapse, signal }) {
  const tab = root.previousElementSibling;
  if (!tab?.matches('.music-tab')) {
    return;
  }
  let mode;
  let interactions;

  function close() {
    interactions?.abort();
    const focused = root.contains(document.activeElement);
    tab.hidden = !viewport.matches;
    tab.setAttribute('aria-expanded', 'false');
    root.inert = viewport.matches;
    if (viewport.matches) {
      root.dataset.drawer = 'closed';
      if (focused) {
        tab.focus({ preventScroll: true });
      }
    } else {
      delete root.dataset.drawer;
    }
  }

  function open() {
    if (!viewport.matches || root.dataset.drawer === 'open') {
      return;
    }
    try {
      mode = localStorage.getItem(modeKey) ?? mode;
    } catch {
      // Private browsing still retains the choice for this page.
    }
    if (mode) {
      deck.collapsed = mode === 'mini';
      renderCollapse();
    }
    root.inert = false;
    root.dataset.drawer = 'open';
    tab.setAttribute('aria-expanded', 'true');
    tab.hidden = true;
    root.querySelector('[data-action="expand"]').focus({ preventScroll: true });
    interactions = new AbortController();
    watchActivity(root, close, interactions.signal);
  }

  on(tab, 'click', open);
  on(viewport, 'change', close);
  on(window, 'pagehide', close);
  signal.addEventListener('abort', close, { once: true });
  // Read the completed toggle after the deck updates aria-expanded.
  on(root, 'click', (event) => {
    if (root.dataset.drawer !== 'open') {
      return;
    }
    if (event.target.closest('[data-action="hide"]')) {
      close();
    } else if (event.target.closest('[data-action="expand"]')) {
      mode = deck.collapsed ? 'mini' : 'open';
      try {
        localStorage.setItem(modeKey, mode);
      } catch {
        // The in-memory preference is sufficient.
      }
    }
  });
  close();
}
