import { createPlayer as defaultCreatePlayer } from './core.js';
import {
  readMusicState as defaultReadState,
  writeMusicState as defaultWriteState,
} from './storage.js';
import { createDeckView } from './deck-view.js';
import { bindDeckPlacement } from './placement.js';
import { bindMusicDrawer } from './drawer.js';

export async function mountMusicDeck(
  root,
  {
    createPlayer = defaultCreatePlayer,
    readMusicState = defaultReadState,
    writeMusicState = defaultWriteState,
  } = {}
) {
  const tracks = JSON.parse(root.dataset.tracks);
  const labels = JSON.parse(root.dataset.labels);

  function storage() {
    return sessionStorage;
  }
  const saved = readMusicState(storage);
  const player = createPlayer(tracks);
  // Explicit initialization wins over viewport and saved presentation.
  const narrowScreen = window.matchMedia(root.dataset.compactQuery);
  const initialCollapse = root.dataset.initiallyCollapsed;

  const deck = initialDeck(initialCollapse, narrowScreen, saved);
  const abort = new AbortController();

  const view = createDeckView(root, tracks, labels);

  function persist() {
    if (deck.state && !deck.suspended && !deck.restoring) {
      writeMusicState(storage, {
        src: tracks[deck.state.trackIndex].src,
        time: deck.state.currentTime,
        volume: deck.state.volume,
        collapsed: deck.collapsed,
        shouldResume: deck.shouldResume,
      });
    }
  }
  function renderCollapse() {
    view.render(deck.state, deck.collapsed);
  }

  const selected = restoreTrack(tracks, player, saved);
  subscribePlayer(player, deck, view, persist);
  function on(target, event, handler) {
    target.addEventListener(event, handler, { signal: abort.signal });
  }
  const actions = { on, persist, renderCollapse };
  bindDeckPlacement(root, abort.signal, () => minimize(deck, actions));
  bindControls(root, deck, { player, tracks }, actions);
  bindMusicDrawer(root, narrowScreen, deck, { ...actions, signal: abort.signal });
  bindRestoration(
    deck,
    { player, tracks, narrowScreen, initialCollapse },
    { storage, readMusicState },
    actions
  );
  // BFCache retains the controller; ordinary navigation discards it with the document.
  renderCollapse();
  for (const button of root.querySelectorAll('button')) {
    button.disabled = false;
  }
  deck.restoring = false;
  deck.shouldResume = selected >= 0 && saved.shouldResume;
  persist();
  if (deck.shouldResume) {
    void player.play();
  }
  let disposed = false;
  function dispose() {
    if (disposed) {
      return;
    }
    disposed = true;
    persist();
    deck.suspended = true;
    abort.abort();
    player.destroy();
    root.removeEventListener('music:destroy', dispose);
  }
  root.addEventListener('music:destroy', dispose, { once: true });
  return dispose;
}

function minimize(deck, { renderCollapse, persist }) {
  if (!deck.collapsed) {
    deck.collapsed = true;
    renderCollapse();
    persist();
  }
}

function subscribePlayer(player, deck, view, persist) {
  player.subscribe((next) => {
    const statusChanged =
      deck.state?.status !== next.status || deck.state?.trackIndex !== next.trackIndex;
    deck.state = next;
    if (!deck.suspended && !deck.restoring) {
      deck.shouldResume = deck.state.status === 'playing' || deck.state.status === 'loading';
    }
    view.render(deck.state, deck.collapsed);
    if (statusChanged || Date.now() - deck.lastWrite > 1000) {
      persist();
      deck.lastWrite = Date.now();
    }
  });
}

function bindControls(root, deck, { player, tracks }, { on, persist, renderCollapse }) {
  function q(selector) {
    return root.querySelector(selector);
  }
  const expand = q('[data-action="expand"]');
  const playlist = q('.music-deck__playlist');

  const seek = q('[data-seek]');
  const volume = q('[data-volume]');

  on(root, 'click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }
    const action = button.dataset.action;
    if (action === 'expand') {
      deck.collapsed = !deck.collapsed;
      renderCollapse();
    } else if (action === 'queue') {
      deck.queueOpen = !deck.queueOpen;
      playlist.dataset.expanded = String(deck.queueOpen);
      q('#music-deck-queue').hidden = !deck.queueOpen;
      button.setAttribute('aria-expanded', String(deck.queueOpen));
      q('[data-queue-label]').textContent = deck.queueOpen ? 'HIDE' : 'SHOW';
    } else if (action === 'mute') {
      toggleMute(player, deck);
    } else if (action === 'play') {
      if (deck.state.status === 'playing' || deck.state.status === 'loading') {
        player.pause();
      } else {
        void player.play();
      }
    } else if (action === 'prev' || action === 'next' || button.hasAttribute('data-track')) {
      const index = button.hasAttribute('data-track')
        ? Number(button.dataset.track)
        : (deck.state.trackIndex + (action === 'prev' ? -1 : 1) + tracks.length) % tracks.length;
      if (index !== deck.state.trackIndex) {
        player.selectTrack(index);
      }
      void player.play();
    }
    persist();
  });
  on(seek, 'input', () => {
    player.seek(Number(seek.value));
    persist();
  });
  on(volume, 'input', () => {
    player.setVolume(Number(volume.value));
    persist();
  });
  on(root, 'keydown', (event) => {
    if (event.key === 'Escape' && !deck.collapsed && !root.dataset.drawer) {
      deck.collapsed = true;
      renderCollapse();
      expand.focus();
      persist();
    }
  });
}

function toggleMute(player, deck) {
  if (deck.state.volume > 0) {
    deck.previousVolume = deck.state.volume;
    player.setVolume(0);
  } else {
    player.setVolume(deck.previousVolume);
  }
}

function bindRestoration(
  deck,
  { player, tracks, narrowScreen, initialCollapse },
  { storage, readMusicState },
  { on, persist, renderCollapse }
) {
  on(narrowScreen, 'change', (event) => {
    if (event.matches && initialCollapse !== 'false') {
      deck.collapsed = true;
      renderCollapse();
      persist();
    }
  });

  on(window, 'pagehide', () => {
    persist();
    deck.suspended = true;
    player.pause();
  });
  on(window, 'pageshow', (event) => {
    if (!event.persisted) {
      return;
    }
    // BFCache may restore a controller older than the session saved by the next page.
    const latest = readMusicState(storage);
    deck.restoring = true;

    const index = restoreTrack(tracks, player, latest);
    if (latest) {
      deck.collapsed = (narrowScreen.matches && initialCollapse !== 'false') || latest.collapsed;
      deck.previousVolume = latest.volume || 0.5;
    }
    deck.suspended = false;
    deck.restoring = false;
    deck.shouldResume = index >= 0 && latest.shouldResume;
    renderCollapse();
    persist();
    if (deck.shouldResume) {
      void player.play();
    }
  });
}

function initialDeck(initialCollapse, narrowScreen, saved) {
  return {
    collapsed:
      initialCollapse === undefined
        ? narrowScreen.matches || (saved?.collapsed ?? true)
        : initialCollapse === 'true',

    suspended: false,
    restoring: true,
    shouldResume: false,
    lastWrite: 0,
    queueOpen: false,
    previousVolume: saved?.volume || 0.5,
  };
}
function restoreTrack(tracks, player, saved) {
  const selected = tracks.findIndex((track) => track.src === saved?.src);
  player.selectTrack(selected < 0 ? 0 : selected, selected < 0 ? 0 : saved.time);
  if (saved) {
    player.setVolume(saved.volume);
  }

  return selected;
}
