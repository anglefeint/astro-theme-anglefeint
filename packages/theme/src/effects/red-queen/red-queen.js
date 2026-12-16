import { createEffectScope } from '../../scripts/effects/lifecycle.js';

const instances = new WeakMap();

const READY_TIMEOUT = 12000;
const COLLAPSE_DELAY = 260;
const FIRST_HOLD = 360;
const FINAL_HOLD = 500;
const IMAGE_DURATION = 1400;
/** Native media owns decoding and playback; the host owns placement and activation. */
export function mountRedQueen(
  shell,
  { reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches, autoPlay = false } = {}
) {
  if (!shell) {
    return () => {};
  }
  if (instances.has(shell)) {
    return instances.get(shell);
  }
  const scope = createEffectScope('red-queen');
  const stage = shell.querySelector('.rq-tv-stage');
  const toggle = shell.querySelector('.rq-tv-toggle');
  if (!stage || !toggle) {
    return scope.dispose;
  }
  scope.add(() => instances.delete(shell));
  if (reducedMotion) {
    const previous = shell.hidden;
    shell.hidden = true;
    scope.add(() => {
      shell.hidden = previous;
    });
    instances.set(shell, scope.dispose);
    return scope.dispose;
  }

  const player = createPlayer({ shell, stage, toggle }, scope, autoPlay);
  scope.listen(toggle, 'click', player.start);
  scope.listen(document, 'visibilitychange', player.visibilityChanged);
  scope.listen(window, 'pagehide', player.stop);
  scope.add(() => {
    player.stop();
    shell.removeAttribute('data-rq-paused');
  });
  instances.set(shell, scope.dispose);
  return scope.dispose;
}

function createPlayer({ shell, stage, toggle }, scope, autoPlay) {
  const playlist = [stage.getAttribute('data-rq-src'), stage.getAttribute('data-rq-src2')].filter(
    Boolean
  );

  let playback,
    autoTimer = 0;
  const state = { media: undefined, pending: undefined };
  collapsed(true);
  if (autoPlay) {
    autoTimer = scope.setTimeout(start, 2000);
  }
  return { start, stop, visibilityChanged };
  function collapsed(value) {
    shell.classList.toggle('rq-tv-collapsed', value);
    toggle.setAttribute('aria-expanded', String(!value));
  }
  function loading(value) {
    shell.classList.toggle('rq-tv-loading', value);
    toggle.disabled = value;
    toggle.setAttribute('aria-busy', String(value));
  }
  function stop() {
    state.pending = undefined;
    playback?.dispose();
    playback = undefined;
    state.media = undefined;
    stage.replaceChildren();
    loading(false);
    collapsed(true);
  }
  function start() {
    scope.clearTimeout(autoTimer);
    stop();
    if (!playlist.length || scope.disposed) {
      return;
    }
    if (document.hidden) {
      state.pending = start;
      return;
    }

    playback = createEffectScope('red-queen-playback');
    playPlaylist(playback, playlist, state, { stage, shell, loading, collapsed, stop });
  }
  function visibilityChanged() {
    const { media, pending } = state;
    shell.toggleAttribute('data-rq-paused', document.hidden);
    if (document.hidden) {
      if (media?.tagName === 'VIDEO') {
        media.pause();
      }
      return;
    }
    if (pending) {
      const next = pending;
      state.pending = undefined;
      next();
    } else if (media?.tagName === 'VIDEO' && !media.ended && stage.querySelector('.rq-tv-ready')) {
      void media.play().catch(() => {
        if (!scope.disposed && state.media === media) {
          stop();
        }
      });
    }
  }
}

function playPlaylist(run, playlist, state, view) {
  play(0);
  function later(fn, delay) {
    return run.setTimeout(() => {
      if (run.disposed) {
        return;
      }
      if (document.hidden) {
        state.pending = fn;
      } else {
        fn();
      }
    }, delay);
  }
  function play(index) {
    if (run.disposed) {
      return;
    }
    if (index >= playlist.length) {
      later(view.stop, COLLAPSE_DELAY);
      return;
    }
    mountItem(
      { run, state, view, later },
      { source: playlist[index], index, last: index === playlist.length - 1 },
      () => play(index + 1)
    );
  }
}

function mountItem({ run, state, view, later }, { source, index, last }, advance) {
  const { stage, shell, loading, collapsed, stop } = view;

  const { current, video, screen } = createMedia(source, index);
  state.media = current;
  stage.replaceChildren(screen);
  loading(true);
  let released = false,
    readyTimer = 0;

  function release() {
    if (released) {
      return;
    }
    released = true;

    releaseMedia(current, video);
  }
  function next() {
    if (run.disposed) {
      return;
    }
    release();
    advance();
  }
  function active() {
    return !run.disposed && !released && state.media === current;
  }
  run.add(release);
  run.listen(
    current,
    'error',
    () => {
      if (active()) {
        stop();
      }
    },
    { once: true }
  );
  function reveal() {
    if (!active()) {
      return;
    }
    run.clearTimeout(readyTimer);
    loading(false);
    if (document.hidden) {
      state.pending = show;
    } else {
      show();
    }
  }
  function show() {
    if (!active()) {
      return;
    }
    collapsed(false);
    screen.classList.add('rq-tv-ready');
    if (video) {
      void current.play().catch(() => {
        if (!run.disposed) {
          stop();
        }
      });
    } else {
      later(next, IMAGE_DURATION + (index ? FINAL_HOLD : FIRST_HOLD));
    }
  }
  if (video) {
    configureVideo(current);
    run.listen(current, 'loadeddata', reveal, { once: true });
    run.listen(current, 'ended', () => later(next, last ? FINAL_HOLD : FIRST_HOLD), { once: true });
  } else {
    current.alt = '';
    run.listen(current, 'load', reveal, { once: true });
  }
  // Native network/media errors must return to an operable replay button.
  readyTimer = later(() => {
    if (!run.disposed && state.media === current && shell.classList.contains('rq-tv-loading')) {
      stop();
    }
  }, READY_TIMEOUT);
  current.src = source;
}

function createMedia(source, index) {
  const video = isVideo(source);
  const current = document.createElement(video ? 'video' : 'img');

  current.className = 'rq-tv-media' + (index ? ' rq-tv-media--secondary' : '');
  current.setAttribute('aria-hidden', 'true');
  const screen = document.createElement('div');
  screen.className = 'rq-tv-screen';
  screen.append(current);

  return { current, video, screen };
}

function releaseMedia(current, video) {
  if (video) {
    current.pause();
  }
  current.removeAttribute('src');
  if (video) {
    current.load();
  }
  current.remove();
}

function configureVideo(current) {
  current.muted = true;
  current.playsInline = true;
  current.preload = 'auto';
  current.loop = false;
  current.disablePictureInPicture = true;
}

function isVideo(source) {
  return /\.(mp4|webm|ogv)(?:[?#]|$)/i.test(source);
}
