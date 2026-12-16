import { createMatrixCorridor } from '../matrix-corridor.js';
import {
  PASSAGE_DURATION_MS,
  SCREEN_EXPAND_MS,
  passageProgress,
  travelProgress,
} from './timeline.js';
import { bindLook, mountDoor } from './passage-input.js';
// Shared overlay and animation clock; callers own navigation or exploration controls.
export function playPassage({
  trigger,
  event,
  palette = 'matrix',
  explore = false,
  reduced = false,
  onComplete,
  container,
  mode = 'full',
}) {
  const inline = Boolean(container);

  const { overlay, canvas } = mountOverlay({
    trigger,
    event,
    palette,
    explore,
    container,
    mode,
    inline,
  });
  const listeners = new AbortController();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const state = { frame: 0, userPaused: false, closed: false, look: { yaw: 0, pitch: 0 } };
  function close() {
    if (state.closed) {
      return;
    }
    state.closed = true;
    listeners.abort();
    cancelAnimationFrame(state.frame);
    state.draw?.dispose?.();
    if (inline && state.draw) {
      canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
    }
    state.draw = undefined;
    overlay.remove();
  }
  try {
    function staticMotion() {
      return reduced || (inline && motion.matches);
    }
    const viewport = inline ? container.getBoundingClientRect() : undefined;
    state.draw = createMatrixCorridor(canvas, palette, viewport, mode);
    state.draw(passageProgress(mode, staticMotion() ? 1 : 0), 0);
    if (reduced) {
      overlay.classList.add('is-static');
    } else {
      overlay.classList.add('is-revealing');
    }
    if (explore && !inline) {
      overlay.focus({ preventScroll: true });
    }

    const options = { container, inline, mode, overlay, canvas, explore, staticMotion, onComplete };
    const clock = createClock(state, options);
    const travel = createTravel(state, options, clock);
    const sync = frameLoop(state, options, clock, travel);
    const { signal } = listeners;
    bindPlayback(close, state, { motion, signal, sync, travel, options, clock });
    if (canExplore(options)) {
      bindLook(state, options, { clock, travel, signal, close });
    }
    if (inline && mode === 'corridor') {
      mountDoor(state, options, { signal, beginTravel: travel.beginTravel });
    }
    sync();
  } catch (error) {
    close();
    throw error;
  }
  return close;
}

function mountOverlay({ trigger, event, palette, explore, container, mode, inline }) {
  const overlay = document.createElement('div');
  overlay.className = inline ? 'passage-inline' : `home-passage${explore ? ' oracle-passage' : ''}`;
  overlay.dataset.palette = palette;
  if (explore && !inline) {
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute(
      'aria-label',
      'Oracle. Drag or use arrow keys to look around after arrival. Face the corridor and click to return. Escape exits.'
    );
    overlay.tabIndex = -1;
  } else if (!inline || mode !== 'corridor') {
    overlay.setAttribute('aria-hidden', 'true');
  }
  if (!inline) {
    const bounds = trigger.getBoundingClientRect();
    const x = event.detail === 0 ? bounds.left + bounds.width / 2 : event.clientX;
    const y = event.detail === 0 ? bounds.top + bounds.height / 2 : event.clientY;
    const width = Math.min(96, innerWidth),
      height = Math.min(60, innerHeight);
    const left = Math.max(0, Math.min(innerWidth - width, x - width / 2));
    const top = Math.max(0, Math.min(innerHeight - height, y - height / 2));
    for (const [name, value] of Object.entries({
      top,
      right: innerWidth - left - width,
      bottom: innerHeight - top - height,
      left,
    })) {
      overlay.style.setProperty(`--passage-inset-${name}`, `${value}px`);
    }
    overlay.style.setProperty('--passage-expand-duration', `${SCREEN_EXPAND_MS}ms`);
  }
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  overlay.append(canvas);
  (container ?? document.body).append(overlay);

  return { overlay, canvas };
}

function createClock(state, { inline, mode, staticMotion }) {
  const start = performance.now();

  state.pausedAt = document.hidden ? start : 0;
  state.pausedDuration = 0;
  const delay = inline ? 0 : SCREEN_EXPAND_MS;

  function clockNow() {
    return (state.pausedAt || performance.now()) - start - state.pausedDuration;
  }
  function progressAt(clock) {
    return state.travel
      ? travelProgress(state.travel.from, state.travel.to, clock - state.travel.start)
      : passageProgress(
          mode,
          staticMotion() ? 1 : Math.min(1, Math.max(0, clock - delay) / PASSAGE_DURATION_MS)
        );
  }
  return { start, clockNow, progressAt };
}

function createTravel(state, { mode, container, overlay, staticMotion }, { clockNow, progressAt }) {
  const { look } = state;
  const origin = mode === 'corridor' ? passageProgress(mode, 0) : 0;

  function beginTravel(to) {
    look.yaw = 0;
    look.pitch = 0;
    delete overlay.dataset.looking;
    (container ?? overlay).style.cursor = '';
    const clock = clockNow(),
      from = progressAt(clock);
    state.travel = {
      from,
      to,
      start: clock - (staticMotion() ? Math.abs(to - from) * PASSAGE_DURATION_MS : 0),
    };
    overlay.dataset.playback = to > from ? 'forward' : 'reverse';
    if (staticMotion()) {
      state.draw(to, clock / 1000, look);
      finishTravel(to);
    }
  }
  function finishTravel(progress) {
    if (
      !state.travel ||
      Math.abs(progress - state.travel.to) > 0.000001 ||
      overlay.dataset.playback === 'idle'
    ) {
      return;
    }
    overlay.dataset.playback = 'idle';
    overlay.dataset.view = state.travel.to === 1 ? 'oracle' : 'corridor';
    if (state.travel.to === 1) {
      (container ?? overlay).style.cursor = 'grab';
    }
    if (state.door && state.travel.to === origin) {
      state.door.disabled = false;
      state.door.style.pointerEvents = '';
      state.door.style.opacity = '';
    }
  }
  overlay.dataset.view =
    mode === 'oracle' || (staticMotion() && mode === 'full') ? 'oracle' : 'corridor';
  overlay.dataset.playback = mode === 'full' && !staticMotion() ? 'forward' : 'idle';

  return { beginTravel, finishTravel, origin };
}

function frameLoop(
  state,
  { explore, mode, overlay, staticMotion, onComplete },
  { start, progressAt, clockNow },
  { finishTravel }
) {
  const persistent = explore || mode !== 'full';
  let last = -Infinity,
    completed = false;
  function drawFrame(progress, elapsed) {
    state.draw(progress, elapsed, state.look);
  }
  function tick(now) {
    if (state.closed) {
      return;
    }
    if (state.userPaused || document.hidden || staticMotion()) {
      return;
    }
    const clock = now - start - state.pausedDuration;
    const progress = progressAt(clock);
    const arriving = mode === 'full' && progress === 1 && !completed;
    if (now - last >= 1000 / 30 || arriving) {
      drawFrame(progress, clock / 1000);
      last = now;
      finishTravel(progress);
    }
    if (arriving) {
      completed = true;
      overlay.dataset.playback = 'idle';
      overlay.dataset.view = 'oracle';
      onComplete?.();
    }
    if (!state.closed && (persistent || !completed)) {
      state.frame = requestAnimationFrame(tick);
    }
  }
  function sync() {
    if (state.closed) {
      return;
    }
    cancelAnimationFrame(state.frame);
    const now = performance.now();
    if (state.userPaused || document.hidden || staticMotion()) {
      if (!state.pausedAt) {
        state.pausedAt = now;
      }
      if (!state.userPaused && staticMotion()) {
        const progress = state.travel ? state.travel.to : passageProgress(mode, 1);
        if (state.travel) {
          state.travel.start =
            clockNow() - Math.abs(state.travel.to - state.travel.from) * PASSAGE_DURATION_MS;
        }
        drawFrame(progress, 0);
        finishTravel(progress);
      }
    } else {
      if (state.pausedAt) {
        state.pausedDuration += now - state.pausedAt;
      }
      state.pausedAt = 0;
      if (persistent || !completed) {
        state.frame = requestAnimationFrame(tick);
      }
    }
  }
  return sync;
}

function bindPlayback(close, state, { motion, signal, sync, travel, options, clock }) {
  const { origin, beginTravel } = travel;

  const { progressAt, clockNow } = clock;
  document.addEventListener('visibilitychange', sync, { signal });
  motion.addEventListener('change', sync, { signal });
  window.addEventListener('pagehide', close, { signal });
  close.pause = () => {
    state.userPaused = true;
    sync();
  };
  close.resume = () => {
    state.userPaused = false;
    sync();
  };
  close.reverse = () => {
    if (state.closed || state.userPaused || !canExplore(options) || progressAt(clockNow()) < 1) {
      return false;
    }
    beginTravel(origin);
    sync();
    return true;
  };
}

function canExplore({ explore, inline, mode }) {
  return explore || (inline && mode === 'corridor');
}
