import { createEffectScope } from '../../scripts/effects/lifecycle.js';

const instances = new WeakMap();
const isVideo = (source) => /\.(mp4|webm|ogv)(?:[?#]|$)/i.test(source);

/** Native media owns decoding and playback; the host owns placement and activation. */
export function mountRedQueen(
  shell,
  { reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches, autoPlay = false } = {}
) {
  if (!shell) return () => {};
  if (instances.has(shell)) return instances.get(shell);
  const scope = createEffectScope('red-queen');
  const stage = shell.querySelector('.rq-tv-stage');
  const toggle = shell.querySelector('.rq-tv-toggle');
  if (!stage || !toggle) return scope.dispose;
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
  const playlist = [stage.getAttribute('data-rq-src'), stage.getAttribute('data-rq-src2')].filter(
    Boolean
  );
  let playback,
    media,
    pending,
    revision = 0,
    autoTimer = 0;
  const collapsed = (value) => {
    shell.classList.toggle('rq-tv-collapsed', value);
    toggle.setAttribute('aria-expanded', String(!value));
  };
  const loading = (value) => {
    shell.classList.toggle('rq-tv-loading', value);
    toggle.disabled = value;
    toggle.setAttribute('aria-busy', String(value));
  };
  const stop = () => {
    revision++;
    pending = undefined;
    playback?.dispose();
    playback = media = undefined;
    stage.replaceChildren();
    loading(false);
    collapsed(true);
  };
  const start = () => {
    scope.clearTimeout(autoTimer);
    stop();
    if (!playlist.length || scope.disposed) return;
    if (document.hidden) {
      pending = start;
      return;
    }
    const token = revision;
    const run = createEffectScope('red-queen-playback');
    playback = run;
    const valid = () => !run.disposed && token === revision;
    const later = (fn, delay) =>
      run.setTimeout(() => {
        if (!valid()) return;
        if (document.hidden) pending = fn;
        else fn();
      }, delay);
    const play = (index) => {
      if (!valid()) return;
      if (index >= playlist.length) {
        later(stop, 260);
        return;
      }
      const source = playlist[index],
        video = isVideo(source);
      media = document.createElement(video ? 'video' : 'img');
      const current = media;
      current.className = 'rq-tv-media' + (index ? ' rq-tv-media--secondary' : '');
      current.setAttribute('aria-hidden', 'true');
      const screen = document.createElement('div');
      screen.className = 'rq-tv-screen';
      screen.append(current);
      stage.replaceChildren(screen);
      loading(true);
      let released = false,
        readyTimer = 0;
      const release = () => {
        if (released) return;
        released = true;
        if (video) current.pause();
        current.removeAttribute('src');
        if (video) current.load();
        current.remove();
      };
      const next = () => {
        if (!valid()) return;
        release();
        play(index + 1);
      };
      run.add(release);
      run.listen(
        current,
        'error',
        () => {
          if (valid() && media === current && !released) stop();
        },
        { once: true }
      );
      const reveal = () => {
        if (!valid() || released || media !== current) return;
        run.clearTimeout(readyTimer);
        loading(false);
        const show = () => {
          if (!valid() || released || media !== current) return;
          collapsed(false);
          screen.classList.add('rq-tv-ready');
          if (video)
            void current.play().catch(() => {
              if (valid()) stop();
            });
          else later(next, 1400 + (index ? 500 : 360));
        };
        if (document.hidden) pending = show;
        else show();
      };
      if (video) {
        current.muted = true;
        current.playsInline = true;
        current.preload = 'auto';
        current.loop = false;
        current.disablePictureInPicture = true;
        run.listen(current, 'loadeddata', reveal, { once: true });
        run.listen(current, 'ended', () => later(next, index === playlist.length - 1 ? 500 : 360), {
          once: true,
        });
      } else {
        current.alt = '';
        run.listen(current, 'load', reveal, { once: true });
      }
      // Native network/media errors must return to an operable replay button.
      readyTimer = later(() => {
        if (valid() && media === current && shell.classList.contains('rq-tv-loading')) stop();
      }, 12000);
      current.src = source;
    };
    play(0);
  };
  scope.listen(toggle, 'click', start);
  scope.listen(document, 'visibilitychange', () => {
    shell.toggleAttribute('data-rq-paused', document.hidden);
    if (document.hidden) {
      if (media?.tagName === 'VIDEO') media.pause();
      return;
    }
    if (pending) {
      const next = pending;
      pending = undefined;
      next();
    } else if (media?.tagName === 'VIDEO' && !media.ended && stage.querySelector('.rq-tv-ready')) {
      void media.play().catch(() => {
        if (!scope.disposed) stop();
      });
    }
  });
  scope.listen(window, 'pagehide', stop);
  scope.add(() => {
    stop();
    shell.removeAttribute('data-rq-paused');
  });
  collapsed(true);
  // Leave initial rendering a head start without waiting for unrelated page assets.
  if (autoPlay) autoTimer = scope.setTimeout(start, 2000);
  instances.set(shell, scope.dispose);
  return scope.dispose;
}
