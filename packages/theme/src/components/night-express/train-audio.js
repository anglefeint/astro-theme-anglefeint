import { createMusicSession } from '../../scripts/music/session.js';
import { watchActivity } from '../../scripts/music/activity.js';

export function mountTrainAudio(root) {
  const tracks = JSON.parse(root.dataset.tracks);
  const labels = JSON.parse(root.dataset.labels);
  const toggle = root.closest('night-express').querySelector('#audio-toggle');
  const play = root.querySelector('[data-toggle]');
  const mute = root.querySelector('[data-mute]');
  const title = root.querySelector('.song span');
  const seek = root.querySelector('.song input');
  const volume = root.querySelector('.volume');
  const list = root.querySelector('[data-list]');
  const queue = root.querySelector('#train-queue');
  let previous;
  function render(state) {
    if (previous?.trackIndex !== state.trackIndex) {
      title.textContent = tracks[state.trackIndex].title;
      for (const button of queue.children) {
        button.ariaPressed = String(Number(button.dataset.index) === state.trackIndex);
      }
    }
    if (previous?.status !== state.status || previous.volume !== state.volume) {
      const playing = state.status === 'playing';
      const active = playing || state.status === 'loading';
      const muted = state.volume === 0;
      toggle.classList.toggle('playing', playing);
      toggle.classList.toggle('silent', muted);
      toggle.title = [labels.label, labels[state.status], muted && labels.mute]
        .filter(Boolean)
        .join(' · ');
      toggle.ariaLabel = toggle.title;
      play.ariaLabel = active ? labels.pause : labels.play;
      play.classList.toggle('active', active);
      mute.ariaPressed = String(muted);
      mute.ariaLabel = muted ? labels.unmute : labels.mute;
      volume.value = state.volume;
    }
    seek.disabled = !state.duration;
    seek.max = state.duration || 100;
    seek.value = state.currentTime;
    previous = state;
  }

  const session = createMusicSession(tracks, render);
  const { signal } = session;
  play.addEventListener('click', session.togglePlay, { signal });
  mute.addEventListener('click', session.toggleMute, { signal });
  root.querySelector('[data-prev]').addEventListener('click', () => session.skip(-1), { signal });
  root.querySelector('[data-next]').addEventListener('click', () => session.skip(1), { signal });
  seek.addEventListener('input', () => session.seek(seek.valueAsNumber), { signal });
  volume.addEventListener('input', () => session.setVolume(volume.valueAsNumber), { signal });
  bindPanel({ root, toggle, play, list, queue }, session);
  return session.destroy;
}

function bindPanel({ root, toggle, play, list, queue }, session) {
  const { signal } = session;
  let interactions;
  function showQueue(open) {
    list.ariaExpanded = String(open);
    queue.hidden = !open;
  }
  function close() {
    interactions?.abort();
    if (root.contains(document.activeElement)) {
      toggle.focus({ preventScroll: true });
    }
    showQueue(false);
    root.hidden = true;
    toggle.ariaExpanded = 'false';
  }
  toggle.addEventListener(
    'click',
    () => {
      if (!root.hidden) {
        close();
        return;
      }
      root.hidden = false;
      toggle.ariaExpanded = 'true';
      play.focus({ preventScroll: true });
      interactions = new AbortController();
      watchActivity(root, close, interactions.signal);
    },
    { signal }
  );
  window.addEventListener('pagehide', close, { signal });
  signal.addEventListener('abort', close, { once: true });
  list.addEventListener('click', () => showQueue(queue.hidden), { signal });
  queue.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest('button');
      if (button) {
        session.playTrack(Number(button.dataset.index));
        showQueue(false);
        list.focus();
      }
    },
    { signal }
  );
}
