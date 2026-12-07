import { createPlayer as defaultCreatePlayer } from './core.js';
import {
  readMusicState as defaultReadState,
  writeMusicState as defaultWriteState,
} from './storage.js';
import { createDeckView } from './deck-view.js';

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
  const storage = () => sessionStorage;
  const saved = readMusicState(storage);
  const player = createPlayer(tracks);
  // Explicit initialization wins over viewport and saved presentation.
  const narrowScreen = window.matchMedia('(max-width: 720px)');
  const initialCollapse = root.dataset.initiallyCollapsed;
  let collapsed =
    initialCollapse === undefined
      ? narrowScreen.matches || (saved?.collapsed ?? true)
      : initialCollapse === 'true';
  let state;
  let suspended = false;
  let restoring = true;
  let shouldResume = false;
  let lastWrite = 0;
  const abort = new AbortController();
  const q = (selector) => root.querySelector(selector);
  const expand = q('[data-action="expand"]');
  const playlist = q('.music-deck__playlist');
  let queueOpen = false;
  let previousVolume = saved?.volume || 0.5;
  const seek = q('[data-seek]');
  const volume = q('[data-volume]');
  const view = createDeckView(root, tracks, labels);
  const persist = () => {
    if (state && !suspended && !restoring)
      writeMusicState(storage, {
        src: tracks[state.trackIndex].src,
        time: state.currentTime,
        volume: state.volume,
        collapsed,
        shouldResume,
      });
  };
  const renderCollapse = () => {
    view.render(state, collapsed);
  };
  const selected = tracks.findIndex((track) => track.src === saved?.src);
  player.selectTrack(selected < 0 ? 0 : selected, selected < 0 ? 0 : saved.time);
  if (saved) player.setVolume(saved.volume);
  player.subscribe((next) => {
    const statusChanged = state?.status !== next.status || state?.trackIndex !== next.trackIndex;
    state = next;
    if (!suspended && !restoring) {
      shouldResume = state.status === 'playing' || state.status === 'loading';
    }
    view.render(state, collapsed);
    if (statusChanged || Date.now() - lastWrite > 1000) {
      persist();
      lastWrite = Date.now();
    }
  });
  const on = (target, event, handler) =>
    target.addEventListener(event, handler, { signal: abort.signal });
  on(narrowScreen, 'change', (event) => {
    if (event.matches && initialCollapse !== 'false') {
      collapsed = true;
      renderCollapse();
      persist();
    }
  });
  on(root, 'click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'expand') {
      collapsed = !collapsed;
      renderCollapse();
    } else if (action === 'queue') {
      queueOpen = !queueOpen;
      playlist.dataset.expanded = String(queueOpen);
      q('#music-deck-queue').hidden = !queueOpen;
      button.setAttribute('aria-expanded', String(queueOpen));
      q('[data-queue-label]').textContent = queueOpen ? 'HIDE' : 'SHOW';
    } else if (action === 'mute') {
      if (state.volume > 0) {
        previousVolume = state.volume;
        player.setVolume(0);
      } else player.setVolume(previousVolume);
    } else if (action === 'play') {
      if (state.status === 'playing' || state.status === 'loading') player.pause();
      else void player.play();
    } else if (action === 'prev' || action === 'next' || button.hasAttribute('data-track')) {
      const index = button.hasAttribute('data-track')
        ? Number(button.dataset.track)
        : (state.trackIndex + (action === 'prev' ? -1 : 1) + tracks.length) % tracks.length;
      if (index !== state.trackIndex) player.selectTrack(index);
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
    if (event.key === 'Escape' && !collapsed) {
      collapsed = true;
      renderCollapse();
      expand.focus();
      persist();
    }
  });
  on(window, 'pagehide', () => {
    persist();
    suspended = true;
    player.pause();
  });
  on(window, 'pageshow', (event) => {
    if (!event.persisted) return;
    // BFCache may restore a controller older than the session saved by the next page.
    const latest = readMusicState(storage);
    restoring = true;
    const index = tracks.findIndex((track) => track.src === latest?.src);
    player.selectTrack(index < 0 ? 0 : index, index < 0 ? 0 : latest.time);
    if (latest) {
      player.setVolume(latest.volume);
      collapsed = (narrowScreen.matches && initialCollapse !== 'false') || latest.collapsed;
      previousVolume = latest.volume || 0.5;
    }
    suspended = false;
    restoring = false;
    shouldResume = index >= 0 && latest.shouldResume;
    renderCollapse();
    persist();
    if (shouldResume) void player.play();
  });
  // BFCache retains the controller; ordinary navigation discards it with the document.
  renderCollapse();
  for (const button of root.querySelectorAll('button')) button.disabled = false;
  restoring = false;
  shouldResume = selected >= 0 && saved.shouldResume;
  persist();
  if (shouldResume) void player.play();
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    persist();
    suspended = true;
    abort.abort();
    player.destroy();
    root.removeEventListener('music:destroy', dispose);
  };
  root.addEventListener('music:destroy', dispose, { once: true });
  return dispose;
}
