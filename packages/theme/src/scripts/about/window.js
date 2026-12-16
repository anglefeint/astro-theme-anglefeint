import { toolFocusTarget } from './launcher.js';
import { createLifetime } from './lifetime.js';
import { bindWindowEvents } from './window-events.js';
const MODES = ['normal', 'closed', 'minimized', 'maximized'];
const COMMANDS = ['open', 'close', 'minimize', 'maximize', 'restore'];

export function initAboutWindow() {
  const panel = document.querySelector('#about-reading-window');
  const bar = panel?.querySelector('.about-window-bar');
  const dock = document.querySelector('[data-about-restore]');
  const opener = document.querySelector('[data-about-open]');
  if (!panel || !bar || !dock || !opener) {
    return { dispose() {}, command() {}, complete: (input) => input };
  }
  const lifetime = createLifetime();
  const { signal } = lifetime;
  const key = `anglefeint:about-window:${location.pathname}`;

  const state = readWindow(key);
  const view = {
    panel,
    dock,
    opener,
    lifetime,
    signal,
    state,
    changing: false,
    ownsFullscreen: false,
    requestingFullscreen: false,
    fullscreenOffset: 0,
  };
  function visible() {
    return state.mode === 'normal' || state.mode === 'maximized';
  }
  function persist() {
    saveWindow(key, state);
  }
  function render() {
    renderWindow(view, visible);
  }
  function change(action, focus, scroll) {
    changeWindow(view, { persist, render, visible }, action, { focus, scroll });
  }
  function perform(action, focus) {
    return performAction(view, { change, render, visible }, action, focus);
  }
  bindWindowEvents(view, { visible, render, persist, change, perform });
  return windowApi(view, { persist, perform });
}

function readWindow(key) {
  let state = { mode: 'normal', scroll: 0, previous: 'normal' };

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.version === 1 && MODES.includes(saved.mode)) {
      state = {
        mode: saved.mode === 'maximized' ? 'normal' : saved.mode,
        scroll: Number.isFinite(saved.scroll) ? Math.max(0, Math.min(saved.scroll, 1000000)) : 0,
        previous: 'normal',
      };
    }
  } catch {
    /* Storage may be unavailable; window controls still work. */
  }

  return state;
}

function saveWindow(key, state) {
  try {
    // Browser fullscreen always needs a fresh user gesture, never a saved preference.
    localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        ...state,
        mode: state.mode === 'maximized' ? 'normal' : state.mode,
        previous: 'normal',
      })
    );
  } catch {
    /* Optional preference. */
  }
}

function renderWindow({ panel, dock, opener, state }, visible) {
  panel.hidden = state.mode === 'closed';
  panel.toggleAttribute('data-minimized', state.mode === 'minimized');
  panel.inert = !visible();
  if (visible()) {
    panel.removeAttribute('aria-hidden');
  } else {
    panel.setAttribute('aria-hidden', 'true');
  }
  dock.hidden = state.mode !== 'minimized';
  opener.hidden = state.mode !== 'closed';
  document.body.dataset.aboutWindow = state.mode;
  const maximize = panel.querySelector('[data-about-action="maximize"]');
  const maximized = state.mode === 'maximized';
  const label = maximized ? maximize.dataset.restoreLabel : maximize.dataset.expandLabel;
  maximize.setAttribute('aria-pressed', String(maximized));
  maximize.setAttribute('aria-label', label);
  maximize.title = `${label} · ${maximized ? 'restore' : 'maximize'}`;
  maximize.querySelector('span').textContent = maximized ? '↙' : '+';
}

function changeWindow(
  view,
  { persist, render, visible },
  action,
  { focus = false, scroll: scrollOverride }
) {
  const { state, lifetime, panel } = view;
  if (Number.isFinite(scrollOverride)) {
    state.scroll = scrollOverride;
  } else if (visible() && state.mode !== 'maximized') {
    state.scroll = window.scrollY;
  }
  if (action === 'close') {
    Object.assign(state, { mode: 'closed', scroll: 0, previous: 'normal' });
  } else if (action === 'minimize') {
    if (!visible()) {
      return;
    }
    state.previous = 'normal';
    state.mode = 'minimized';
  } else if (action === 'maximize') {
    state.mode = 'maximized';
  } else if (action === 'open' || action === 'restore') {
    if (state.mode === 'minimized') {
      state.mode = state.previous;
    } else {
      state.mode = 'normal';
    }
  }
  const targetScroll = state.scroll;
  view.changing = true;
  render();
  persist();

  if (focus) {
    focusTarget(view, visible()).focus({ preventScroll: true });
  }
  // Restore after layout changes, without an animated scroll or a new frame loop.
  lifetime.frame(() => {
    if (state.mode === 'maximized') {
      panel.scrollTo({ top: view.fullscreenOffset, behavior: 'instant' });
    } else {
      window.scrollTo({ top: state.mode === 'closed' ? 0 : targetScroll, behavior: 'instant' });
      state.scroll = visible() ? window.scrollY : targetScroll;
    }
    view.changing = false;
    persist();
  });
}

function focusTarget({ panel, opener, dock, state }, visible) {
  if (visible) {
    return panel.querySelector('[data-about-action="maximize"]');
  }
  if (state.mode === 'closed') {
    return toolFocusTarget(opener);
  }
  return dock;
}

async function performAction(view, actions, action, focus = false) {
  const { state, panel, signal } = view;
  const { change } = actions;
  if (view.requestingFullscreen) {
    return false;
  }

  if (action === 'maximize') {
    return maximize(view, actions, focus);
  }
  if (view.ownsFullscreen && document.fullscreenElement === panel) {
    const scroll = state.scroll;
    view.ownsFullscreen = false;
    try {
      await document.exitFullscreen();
    } catch {
      view.ownsFullscreen = document.fullscreenElement === panel;
      if (view.ownsFullscreen) {
        return false;
      }
    }
    if (!signal.aborted) {
      change(action, focus, scroll);
    }
  } else {
    change(action, focus);
  }
  return true;
}

async function maximize(view, { change, visible, render }, focus) {
  const { panel, state, signal } = view;
  const root = panel;
  if (document.fullscreenElement === root && view.ownsFullscreen) {
    return true;
  }
  if (!document.fullscreenEnabled || !root.requestFullscreen) {
    panel.querySelector('[data-about-action="maximize"]').title = 'F11';
    return false;
  }
  const scroll = visible() ? window.scrollY : state.scroll;
  if (!visible()) {
    change('open');
  }
  view.fullscreenOffset = Math.max(
    0,
    scroll - (panel.getBoundingClientRect().top + window.scrollY)
  );
  view.requestingFullscreen = true;
  view.ownsFullscreen = true;
  try {
    // Called directly from the click/terminal key event, before any await.
    await root.requestFullscreen({ navigationUI: 'hide' });
    if (signal.aborted) {
      if (document.fullscreenElement === root) {
        void document.exitFullscreen().catch(() => {});
      }
      return false;
    }
    if (document.fullscreenElement !== root) {
      view.ownsFullscreen = false;
      return false;
    }
    change('maximize', focus, scroll);
    return true;
  } catch {
    view.ownsFullscreen = false;
    if (!signal.aborted) {
      render();
      panel.querySelector('[data-about-action="maximize"]').title += ' · F11';
    }
    return false;
  } finally {
    view.requestingFullscreen = false;
  }
}

function windowApi(view, { persist, perform }) {
  const { panel, dock, opener, lifetime } = view;
  const controls = panel.querySelectorAll('[data-about-action]');
  controls.forEach((button) => {
    button.disabled = false;
  });
  return {
    async command(input) {
      const command = input.trim();
      if (!COMMANDS.includes(command)) {
        return;
      }
      const performed = await perform(command);

      if (performed === false) {
        return { lines: [command + ' → F11'] };
      }
      return { lines: [command === 'close' ? 'close → open' : command] };
    },
    complete(input) {
      if (!input || /\s/.test(input)) {
        return input;
      }
      const matches = COMMANDS.filter((command) => command.startsWith(input));
      return matches.length === 1 ? matches[0] : input;
    },
    dispose() {
      persist();
      lifetime.dispose();
      if (view.ownsFullscreen && document.fullscreenElement === panel) {
        void document.exitFullscreen().catch(() => {});
      }
      view.ownsFullscreen = false;
      panel.hidden = false;
      panel.removeAttribute('data-minimized');
      panel.removeAttribute('aria-hidden');
      panel.inert = false;
      controls.forEach((button) => {
        button.disabled = true;
      });
      dock.hidden = true;
      opener.hidden = true;
      delete document.body.dataset.aboutWindow;
    },
  };
}
