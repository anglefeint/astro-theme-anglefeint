import { nextInSession } from '../../../utils/random/index.js';
import { createEffectScope } from '../../effects/lifecycle.js';
import { loadEdge, scan } from './scan.js';
import { powerOn } from './power-on.js';
import { rebuild } from './rebuild.js';

function powerOnWithScan(context) {
  scan(context, 310);
  powerOn(context, 340);
}

const intros = {
  scan: { run: scan, needsEdge: true },
  rebuild: { run: rebuild },
  powerOn: { run: powerOn },
  powerOnWithScan: { run: powerOnWithScan, needsEdge: true },
};

// The responsive image is always the fallback. Only the scan uses a second asset.
export function initHeroSignal(reduced) {
  const shell = document.querySelector('.hero-shell');
  const image = shell?.querySelector('.hero-base-image');
  if (!image || reduced || !image.animate) {
    return;
  }
  const scope = createEffectScope('hero-signal');
  const outline = shell.querySelector('.hero-outline');
  const beam = shell.querySelector('.hero-beam');
  const stack = shell.querySelector('.hero-stack');
  let intro;
  let pending = true;
  let visible = !window.IntersectionObserver;
  let revision = 0;
  const playback = createPlayback({ stack, beam, outline });
  function stop() {
    revision++;
    playback.cancel();
  }
  function canPlay() {
    return !scope.disposed && visible && !document.hidden && image.naturalWidth > 0;
  }
  async function play() {
    if (!pending || !canPlay()) {
      return;
    }
    intro ??= intros[nextInSession('article-hero', Object.keys(intros))];
    pending = false;
    const ticket = revision;
    if (intro.needsEdge && image.dataset.edgeSources) {
      const url = await loadEdge(image);
      if (ticket !== revision) {
        return;
      }
      if (!canPlay()) {
        pending = true;
        playback.settleReplay();
        return;
      }
      if (url) {
        outline.style.backgroundImage = 'url(' + JSON.stringify(url) + ')';
      }
    }
    playback.start(intro);
  }
  function sync() {
    // A queued or paused cover must not lock the article controls offscreen.
    if (!canPlay()) {
      playback.settleReplay();
    }
    playback.sync(visible && !document.hidden);
    void play();
  }
  function replay() {
    if (scope.disposed) {
      return;
    }
    stop();
    pending = true;
    if (!canPlay()) {
      return;
    }
    return playback.replay(play);
  }
  observeHero(
    scope,
    { image, stack },
    {
      play,
      inView(value) {
        visible = value;
        sync();
      },
      sync,
    }
  );
  scope.add(stop);
  sync();
  return { replay, dispose: scope.dispose };
}

function createPlayback({ stack, beam, outline }) {
  let cleanup, resolveReplay;

  function settleReplay() {
    resolveReplay?.();
    resolveReplay = undefined;
  }
  function finish() {
    cleanup?.();
    cleanup = undefined;
    outline.style.backgroundImage = '';
    settleReplay();
  }

  const animations = new Set();
  function animate(target, frames, duration, ...timing) {
    const [delay = 0, easing = 'linear'] = timing;
    track(target.animate(frames, { duration, delay, easing, fill: 'backwards' }));
  }
  function track(animation) {
    animations.add(animation);
    function completeAnimation() {
      if (animations.delete(animation) && !animations.size) {
        finish();
      }
    }
    animation.oncancel = completeAnimation;
    animation.onfinish = completeAnimation;
  }

  function cancel() {
    for (const animation of animations) {
      animation.cancel();
    }
    animations.clear();
    finish();
  }
  function sync(active) {
    for (const animation of animations) {
      if (animation.playState === 'finished') {
        continue;
      }
      if (!active) {
        animation.pause();
      } else if (animation.playState === 'paused') {
        animation.play();
      }
    }
  }
  return {
    cancel,
    sync,
    settleReplay,
    start(intro) {
      cleanup = intro.run({ stack, beam, outline, animate });
    },
    replay(play) {
      return new Promise((resolve) => {
        resolveReplay = resolve;
        void play();
      });
    },
  };
}

function observeHero(scope, { image, stack }, { play, inView, sync }) {
  scope.listen(image, 'load', play);
  scope.listen(document, 'visibilitychange', sync);
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(([entry]) => {
      inView(entry.isIntersecting);
    });
    observer.observe(stack);
    scope.add(() => observer.disconnect());
  }
}
