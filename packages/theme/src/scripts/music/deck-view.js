// Presentation only: audio, persistence and navigation stay in deck.js.

const statusText = {
  idle: 'STANDBY',
  loading: 'BOOTING',
  playing: 'STREAMING',
  paused: 'STANDBY',
  error: 'OFFLINE',
  blocked: 'LOCKED',
};
export function createDeckView(root, tracks, labels) {
  function q(selector) {
    return root.querySelector(selector);
  }
  const nodes = Object.fromEntries(
    ['title', 'artist', 'eyebrow', 'state', 'status', 'time', 'seek', 'volume'].map((key) => [
      key,
      q(`[data-${key}]`),
    ])
  );
  const play = q('[data-action="play"]');
  const playLabel = play.querySelector('[data-control-label]');
  const expand = q('[data-action="expand"]');
  const expandLabel = expand.querySelector('[data-control-label]');
  const mute = q('[data-action="mute"]');
  const buttons = [...root.querySelectorAll('[data-track]')];
  const details = [
    ...root.querySelectorAll(
      '.music-deck__status-row, .music-deck__track, .music-deck__signal-row, .music-deck__playlist, .music-deck__footer'
    ),
  ];

  let lastProgress;
  return {
    render(state, collapsed) {
      renderPanel(state, collapsed);
      if (!state) {
        return;
      }
      renderPlayback(state);
      if (!collapsed) {
        renderDetails(state);
      }
    },
  };
  function renderPanel(state, collapsed) {
    attribute(root, 'data-collapsed', String(collapsed));
    for (const node of details) {
      property(node, 'hidden', collapsed);
    }
    text(nodes.eyebrow, collapsed ? tracks[state?.trackIndex ?? 0].title : 'AUDIO CHANNEL');
    text(expandLabel, collapsed ? 'OPEN' : 'MIN');
    attribute(expand, 'aria-expanded', String(!collapsed));
    attribute(expand, 'aria-label', collapsed ? labels.open : labels.close);
  }
  function renderPlayback(state) {
    attribute(root, 'data-status', state.status);
    const active = state.status === 'playing' || state.status === 'loading';
    text(playLabel, active ? 'PAUSE' : 'PLAY');
    attribute(play, 'aria-label', active ? labels.pause : labels.play);
    const progress = `${state.duration ? Math.min(100, (state.currentTime / state.duration) * 100) : 0}%`;
    if (progress !== lastProgress) {
      root.style.setProperty('--music-progress', progress);
      lastProgress = progress;
    }
  }
  // Hidden details catch up synchronously when expanded, using the latest state.

  function renderDetails(state) {
    text(nodes.title, tracks[state.trackIndex].title);
    text(nodes.artist, tracks[state.trackIndex].artist);

    text(nodes.state, statusText[state.status]);
    text(nodes.status, labels[state.status]);
    const muted = state.volume === 0;
    text(mute, muted ? 'UNMUTE' : 'MUTE');
    attribute(mute, 'aria-label', muted ? labels.unmute : labels.mute);
    attribute(mute, 'aria-pressed', String(muted));
    property(nodes.seek, 'disabled', !state.duration);
    property(nodes.seek, 'max', String(state.duration || 100));
    property(nodes.seek, 'value', String(state.currentTime));
    const elapsed = `${time(state.currentTime)} / ${state.duration ? time(state.duration) : '--:--'}`;
    attribute(nodes.seek, 'aria-valuetext', elapsed);
    text(nodes.time, elapsed);
    property(nodes.volume, 'value', String(state.volume));
    for (const button of buttons) {
      const selected = String(Number(button.dataset.track) === state.trackIndex);
      attribute(button, 'data-active', selected);
      attribute(button, 'aria-pressed', selected);
    }
  }
}
function property(node, key, value) {
  if (node[key] !== value) {
    node[key] = value;
  }
}
function attribute(node, key, value) {
  if (node.getAttribute(key) !== value) {
    node.setAttribute(key, value);
  }
}

function text(node, value) {
  property(node, 'textContent', value);
}
function time(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}
