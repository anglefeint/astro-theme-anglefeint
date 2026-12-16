export function bindWindowEvents(view, actions) {
  const { panel, state, signal, dock, opener } = view;
  const { perform } = actions;
  bindAnchors(view, actions);
  panel.querySelectorAll('[data-about-action]').forEach((button) => {
    button.addEventListener(
      'click',
      () => {
        const action = button.dataset.aboutAction;
        void perform(
          action === 'maximize' && state.mode === 'maximized' ? 'restore' : action,
          true
        );
      },
      { signal }
    );
  });
  dock.addEventListener(
    'click',
    () => {
      void perform('restore', true);
    },
    { signal }
  );
  opener.addEventListener(
    'click',
    () => {
      void perform('open', true);
    },
    { signal }
  );

  bindFullscreen(view, actions);
  bindScroll(view, actions);
}

function bindFullscreen(view, { change, perform }) {
  const { panel, state, signal } = view;
  document.addEventListener(
    'fullscreenchange',
    () => {
      if (!view.ownsFullscreen || document.fullscreenElement === panel) {
        return;
      }
      view.ownsFullscreen = false;
      // Escape/native browser exits must also restore the green button and page layout.
      if (state.mode === 'maximized') {
        change('restore', true);
      }
    },
    { signal }
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (
        event.key === 'Escape' &&
        !event.defaultPrevented &&
        view.ownsFullscreen &&
        document.fullscreenElement === panel
      ) {
        void perform('restore');
      }
    },
    { signal }
  );
}

function bindScroll(view, { visible, persist }) {
  const { state, signal } = view;
  window.addEventListener(
    'scroll',
    () => {
      if (visible() && state.mode !== 'maximized' && !view.changing) {
        state.scroll = window.scrollY;
      }
    },
    { passive: true, signal }
  );
  window.addEventListener('pagehide', persist, { signal });

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        persist();
      }
    },
    { signal }
  );
}

function bindAnchors(view, { render, persist, perform, visible }) {
  const { state, panel, signal, lifetime } = view;
  function anchorTarget(hash = location.hash) {
    try {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      return target && panel.contains(target) ? target : null;
    } catch {
      return null;
    }
  }
  function revealAnchor(target) {
    if (view.ownsFullscreen && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    state.mode = 'normal';
    render();
    persist();
    lifetime.frame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
  }
  const initialTarget = anchorTarget();
  if (initialTarget) {
    revealAnchor(initialTarget);
  } else {
    render();
    if (state.mode !== 'closed' && state.scroll > 0) {
      const targetScroll = state.scroll;
      view.changing = true;
      lifetime.frame(() => {
        window.scrollTo({ top: targetScroll, behavior: 'instant' });
        view.changing = false;
      });
    }
  }

  function followHash() {
    const target = anchorTarget();
    if (target) {
      revealAnchor(target);
    }
  }
  window.addEventListener('pageshow', followHash, { signal });
  window.addEventListener('hashchange', followHash, { signal });
  document.addEventListener(
    'click',
    (event) => {
      followLink(event, { visible, perform, anchorTarget, revealAnchor });
    },
    { signal }
  );
}

function followLink(event, { visible, perform, anchorTarget, revealAnchor }) {
  const link = plainLink(event);
  if (!link) {
    return;
  }
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname) {
    return;
  }
  if (
    !url.hash &&
    !visible() &&
    link.closest('header') &&
    (!link.target || link.target === '_self')
  ) {
    event.preventDefault();
    void perform('open', true);
    return;
  }
  const target = anchorTarget(url.hash);
  if (target && !visible()) {
    revealAnchor(target);
  }
}

function plainLink(event) {
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  return link;
}
