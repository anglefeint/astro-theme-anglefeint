import { mountKeyButton } from '../effects/key-button/key-button.js';
// Interaction only: scene timing and rendering belong to the shared passage player.
export function initSignalPreview(signal, loadPlayer = () => import('./matrix-passage/player.js')) {
  const panel = document.querySelector('.home-signal-monitor');
  const viewport = panel?.querySelector('.home-signal-viewport');
  if (!viewport) {
    return;
  }
  const entrance = panel.querySelector('.home-signal-enter');

  const state = {
    proximityBounds: panel.getBoundingClientRect(),
    activated: false,
    timer: 0,
    idleTimer: 0,
    collapseTimer: 0,
    revision: 0,
    paused: false,
    pointerInside: false,
  };
  const options = { signal };
  function interested() {
    return state.activated && (state.pointerInside || panel.contains(document.activeElement));
  }
  const nodes = { panel, viewport, entrance };
  function clear(dispose = true) {
    resetPreview(nodes, state, { interested, key }, dispose);
  }
  function show() {
    expandPreview(nodes, state, { signal, interested, loadPlayer, clear });
  }
  function leave(event) {
    // activeElement can be the document body during an internal focus transfer.
    if (panel.contains(event.relatedTarget) || interested()) {
      return;
    }
    clear(false);
  }

  bindPointer(panel, state, signal, clear);

  const key = bindEntrance(entrance, panel, state, { signal, interested, show });
  panel.addEventListener('focusout', leave, options);
  panel.addEventListener(
    'passage-door-opened',
    () => {
      if (panel.contains(document.activeElement)) {
        panel.querySelector('.home-signal-scroll')?.focus({ preventScroll: true });
      }
    },
    options
  );
  window.addEventListener(
    'resize',
    () => {
      clear();
      panel.style.removeProperty('--signal-rest-width');
      panel.style.removeProperty('--signal-rest-height');
      state.proximityBounds = panel.getBoundingClientRect();
    },
    options
  );
  window.addEventListener('pagehide', () => clear(), options);
  return {
    pause() {
      state.paused = true;
      delete panel.dataset.near;
      clear(false);
    },
    resume() {
      state.paused = false;
      show();
    },
    dispose: clear,
  };
}

function resetPreview({ panel, entrance, viewport }, state, { interested, key }, dispose) {
  function release() {
    clearTimeout(state.idleTimer);
    state.idleTimer = 0;
    state.close?.();
    state.close = undefined;
  }

  state.activated = false;
  key?.reset();
  delete panel.dataset.unlocking;
  delete panel.dataset.unlocked;
  state.revision++;
  clearTimeout(state.timer);
  state.timer = 0;
  clearTimeout(state.collapseTimer);
  state.close?.pause();
  if (dispose) {
    release();
  } else if (state.close) {
    clearTimeout(state.idleTimer);
    state.idleTimer = window.setTimeout(release, 15000);
  }
  delete panel.dataset.preview;
  if (entrance) {
    entrance.inert = false;
  }
  viewport.inert = true;
  if (dispose) {
    delete panel.dataset.expanded;
  } else {
    state.collapseTimer = window.setTimeout(
      () => {
        if (!interested()) {
          delete panel.dataset.expanded;
        }
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1000
    );
  }
}

function expandPreview(
  { panel, entrance, viewport },
  state,
  { signal, interested, loadPlayer, clear }
) {
  if (panel.hasAttribute('data-unlocking')) {
    return;
  }
  if (state.paused || !interested() || !panel.getClientRects().length) {
    return;
  }
  if (panel.hasAttribute('data-expanded') && (state.timer || panel.hasAttribute('data-preview'))) {
    return;
  }
  clearTimeout(state.collapseTimer);
  clearTimeout(state.timer);
  clearTimeout(state.idleTimer);
  if (!panel.style.getPropertyValue('--signal-rest-width')) {
    const bounds = panel.getBoundingClientRect();
    panel.style.setProperty('--signal-rest-width', `${bounds.width}px`);
    panel.style.setProperty('--signal-rest-height', `${bounds.height}px`);
    // Commit numeric resting dimensions before transitioning away from intrinsic size.
    void panel.offsetWidth;
  }
  panel.dataset.expanded = '';
  const request = ++state.revision;
  state.timer = window.setTimeout(async () => {
    state.timer = 0;
    try {
      state.loading ??= loadPlayer().catch((error) => {
        state.loading = undefined;
        throw error;
      });
      const { playPassage } = await state.loading;
      if (signal.aborted || state.paused || request !== state.revision || !interested()) {
        return;
      }
      if (state.close) {
        state.close.resume();
      } else {
        state.close = playPassage({ container: viewport, mode: 'corridor' });
      }
      panel.dataset.preview = '';
      viewport.inert = false;
      if (document.activeElement === entrance) {
        panel.querySelector('.home-signal-scroll')?.focus({ preventScroll: true });
      }
      if (entrance) {
        entrance.inert = true;
      }
    } catch {
      if (signal.aborted || request !== state.revision) {
        return;
      }
      clear();
    }
  }, 800);
}

function bindPointer(panel, state, signal, clear) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');

  const options = { signal };
  document.addEventListener(
    'pointermove',
    (event) => {
      if (
        state.paused ||
        state.activated ||
        !fine.matches ||
        event.pointerType === 'touch' ||
        !state.proximityBounds.width
      ) {
        delete panel.dataset.near;
        return;
      }
      const dx = Math.max(
        state.proximityBounds.left - event.clientX,
        0,
        event.clientX - state.proximityBounds.right
      );
      const dy = Math.max(
        state.proximityBounds.top - event.clientY,
        0,
        event.clientY - state.proximityBounds.bottom
      );
      panel.toggleAttribute('data-near', dx * dx + dy * dy < 14400);
    },
    { signal, passive: true }
  );
  document.addEventListener(
    'pointerleave',
    () => {
      delete panel.dataset.near;
    },
    options
  );
  panel.addEventListener(
    'pointerenter',
    () => {
      state.pointerInside = true;
    },
    options
  );
  panel.addEventListener(
    'pointerleave',
    () => {
      state.pointerInside = false;
      if (state.activated) {
        clear(false);
      }
    },
    options
  );
}

function bindEntrance(entrance, panel, state, { signal, interested, show }) {
  return mountKeyButton(entrance, {
    signal,
    onStart() {
      if (state.paused || state.activated) {
        return false;
      }
      state.activated = true;
      clearTimeout(state.collapseTimer);
      clearTimeout(state.idleTimer);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        panel.dataset.unlocking = '';
      }
    },
    onUnlock() {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        panel.dataset.unlocked = '';
      }
      delete panel.dataset.unlocking;
      if (!signal.aborted && interested()) {
        show();
      }
    },
  });
}
