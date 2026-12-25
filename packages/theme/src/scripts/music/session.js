import { createPlayer as defaultCreatePlayer } from './core.js';
import {
  readMusicState as defaultReadState,
  writeMusicState as defaultWriteState,
} from './storage.js';

export function createMusicSession(
  tracks,
  render,
  {
    createPlayer = defaultCreatePlayer,
    readMusicState = defaultReadState,
    writeMusicState = defaultWriteState,
    presentation,
  } = {}
) {
  const player = createPlayer(tracks);
  const events = new AbortController();
  const { signal } = events;
  const playback = {};
  let collapsed;
  let suspended = true;

  function storage() {
    return sessionStorage;
  }

  function persist() {
    if (suspended) {
      return;
    }
    const { state } = playback;
    writeMusicState(storage, {
      src: tracks[state.trackIndex].src,
      time: state.currentTime,
      volume: state.volume,
      collapsed: presentation?.collapsed ?? collapsed,
      shouldResume: isActive(state),
    });
    playback.lastWrite = Date.now();
  }

  function restore(fromCache) {
    const saved = readMusicState(storage);
    const index = tracks.findIndex((track) => track.src === saved?.src);
    collapsed = saved?.collapsed ?? true;
    playback.previousVolume = saved?.volume || 0.5;
    if (fromCache && saved) {
      presentation?.restore(collapsed);
    }
    player.selectTrack(index < 0 ? 0 : index, index < 0 ? 0 : saved.time);
    if (saved) {
      player.setVolume(saved.volume);
    }
    suspended = false;
    if (index >= 0 && saved.shouldResume) {
      void player.play();
    } else {
      persist();
    }
  }

  subscribePlayer(player, playback, render, persist);
  restore(false);
  bindPageLifecycle(
    signal,
    () => {
      persist();
      suspended = true;
      player.pause();
    },
    restore
  );

  function destroy() {
    if (signal.aborted) {
      return;
    }
    persist();
    suspended = true;
    events.abort();
    player.destroy();
  }

  return {
    signal,
    persist,
    destroy,
    ...playbackControls(player, tracks.length, playback, persist),
  };
}

function subscribePlayer(player, playback, render, persist) {
  player.subscribe((next) => {
    const { state } = playback;
    const changed = state?.status !== next.status || state?.trackIndex !== next.trackIndex;
    playback.state = next;
    if (state?.volume && next.volume === 0) {
      playback.previousVolume = state.volume;
    }
    render(next);
    if (changed || Date.now() - playback.lastWrite > 1000) {
      persist();
    }
  });
}

function bindPageLifecycle(signal, suspend, restore) {
  window.addEventListener('pagehide', suspend, { signal });
  window.addEventListener(
    'pageshow',
    (event) => {
      if (event.persisted) {
        restore(true);
      }
    },
    { signal }
  );
}

function playbackControls(player, count, playback, persist) {
  function playTrack(index) {
    if (index !== playback.state.trackIndex) {
      player.selectTrack(index);
    }
    void player.play();
  }
  return {
    playTrack,
    togglePlay() {
      if (isActive(playback.state)) {
        player.pause();
      } else {
        void player.play();
      }
    },
    toggleMute() {
      player.setVolume(playback.state.volume ? 0 : playback.previousVolume);
      persist();
    },
    skip(delta) {
      playTrack((playback.state.trackIndex + delta + count) % count);
    },
    seek(time) {
      player.seek(time);
      persist();
    },
    setVolume(volume) {
      player.setVolume(volume);
      persist();
    },
  };
}

function isActive(state) {
  return state.status === 'playing' || state.status === 'loading';
}
