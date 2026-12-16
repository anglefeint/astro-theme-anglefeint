// No DOM, site config or storage dependencies. Each selected source owns its audio instance.
export function createPlayer(tracks, createAudio = () => new Audio(), fetchAudio = fetch) {
  let source;
  let playAttempt = 0;
  let disposed = false;
  const { state, emit, subscribe, clear } = createPlaybackState();
  function stopAudio() {
    playAttempt++;
    source?.dispose();
    source = undefined;
  }

  function selectTrack(index, time = 0) {
    if (disposed || !tracks[index]) {
      return;
    }
    stopAudio();
    Object.assign(state, {
      trackIndex: index,
      status: 'idle',
      currentTime: Number.isFinite(time) ? Math.max(0, time) : 0,
      duration: 0,
    });
    emit();
  }

  function nextTrack() {
    selectTrack((state.trackIndex + 1) % tracks.length);
    void play();
  }

  async function play() {
    if (disposed || !tracks[state.trackIndex]) {
      return;
    }
    if (state.status === 'error') {
      stopAudio();
    }
    if (!source) {
      source = createSource(createAudio(), tracks[state.trackIndex].src, fetchAudio, {
        state,
        emit,
        nextTrack,
      });
    }
    const current = source;
    const attempt = ++playAttempt;
    state.status = 'loading';
    emit();
    try {
      await current.ready;
      if (disposed || current !== source || attempt !== playAttempt) {
        return;
      }
      await current.audio.play();
    } catch (error) {
      if (!disposed && current === source && attempt === playAttempt && state.status !== 'paused') {
        state.status = error?.name === 'NotAllowedError' ? 'blocked' : 'error';
        emit();
      }
    }
  }
  return {
    play,
    selectTrack,
    pause() {
      if (disposed) {
        return;
      }
      playAttempt++;
      source?.audio.pause();
      state.status = 'paused';
      emit();
    },
    ...audioControls(() => source, state, emit),
    subscribe,
    destroy() {
      disposed = true;
      stopAudio();
      clear();
    },
  };
}

// One download and object URL survive pause/resume until this track is released.
function createSource(audio, src, fetchAudio, { state, emit, nextTrack }) {
  const download = new AbortController();
  const { signal } = download;
  let objectUrl;
  audio.preload = 'none';
  audio.volume = state.volume;
  bindAudioEvents(audio, state, on, nextTrack);
  return { audio, ready: load(), dispose };

  function on(event, fn) {
    audio.addEventListener(
      event,
      () => {
        if (!signal.aborted) {
          fn();
          emit();
        }
      },
      { signal }
    );
  }

  async function load() {
    // A complete local Blob remains seekable even when the host ignores Range requests.
    const response = await fetchAudio(src, { signal });
    if (!response.ok) {
      throw new Error(`Audio download failed: ${response.status}`);
    }
    const blob = await response.blob();
    if (signal.aborted) {
      return;
    }
    objectUrl = URL.createObjectURL(blob);
    audio.src = objectUrl;
    // Restore the default start position before playback begins.
    if (state.currentTime > 0) {
      audio.currentTime = state.currentTime;
    }
  }

  function dispose() {
    download.abort();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

function bindAudioEvents(current, state, on, nextTrack) {
  on('loadedmetadata', () => {
    state.duration = Number.isFinite(current.duration) ? current.duration : 0;
    if (state.currentTime && state.duration) {
      current.currentTime = Math.min(state.currentTime, Math.max(0, state.duration - 0.1));
    }
  });
  on('timeupdate', () => {
    state.currentTime = current.currentTime;
  });
  on('playing', () => {
    state.status = 'playing';
  });
  on('waiting', () => {
    if (!current.paused) {
      state.status = 'loading';
    }
  });
  on('pause', () => {
    if (state.status !== 'error') {
      state.status = 'paused';
    }
  });
  on('error', () => {
    state.status = 'error';
  });
  on('ended', nextTrack);
}

function createPlaybackState() {
  const listeners = new Set();
  const state = { trackIndex: 0, status: 'idle', currentTime: 0, duration: 0, volume: 0.5 };

  function emit() {
    for (const listener of listeners) {
      listener({ ...state });
    }
  }

  return {
    state,
    emit,
    clear: () => listeners.clear(),
    subscribe(listener) {
      listeners.add(listener);
      listener({ ...state });
      return () => listeners.delete(listener);
    },
  };
}

function audioControls(getSource, state, emit) {
  return {
    seek(time) {
      const audio = getSource()?.audio;
      if (!audio || !state.duration || !Number.isFinite(time)) {
        return;
      }
      audio.currentTime = Math.max(0, Math.min(time, state.duration));
      state.currentTime = audio.currentTime;
      emit();
    },
    setVolume(value) {
      if (!Number.isFinite(value)) {
        return;
      }
      state.volume = Math.max(0, Math.min(1, value));
      const source = getSource();
      if (source) {
        source.audio.volume = state.volume;
      }
      emit();
    },
  };
}
