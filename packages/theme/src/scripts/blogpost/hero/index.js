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
  if (!image || reduced || !image.animate) return;
  const scope = createEffectScope('hero-signal');
  const outline = shell.querySelector('.hero-outline');
  const beam = shell.querySelector('.hero-beam');
  const stack = shell.querySelector('.hero-stack');
  let intro;
  let pending = true;
  let visible = !window.IntersectionObserver;
  let revision = 0;
  let cleanup, resolveReplay;
  const animations = new Set();
  const settleReplay = () => {
    resolveReplay?.();
    resolveReplay = undefined;
  };
  const finish = () => {
    cleanup?.();
    cleanup = undefined;
    outline.style.backgroundImage = '';
    settleReplay();
  };
  const stop = () => {
    revision++;
    for (const animation of animations) animation.cancel();
    animations.clear();
    finish();
  };
  const animate = (target, frames, duration, delay = 0, easing = 'linear') => {
    const animation = target.animate(frames, { duration, delay, easing, fill: 'backwards' });
    animations.add(animation);
    animation.onfinish = animation.oncancel = () => {
      if (animations.delete(animation) && !animations.size) finish();
    };
  };
  const canPlay = () => visible && !document.hidden && image.naturalWidth > 0;
  const play = async () => {
    if (!pending || !canPlay()) return;
    intro ??= intros[nextInSession('article-hero', Object.keys(intros))];
    pending = false;
    const ticket = revision;
    if (intro.needsEdge && image.dataset.edgeSources) {
      const url = await loadEdge(image);
      if (ticket !== revision) return;
      if (!canPlay()) {
        pending = true;
        settleReplay();
        return;
      }
      if (url) outline.style.backgroundImage = 'url(' + JSON.stringify(url) + ')';
    }
    cleanup = intro.run({ stack, beam, outline, animate });
  };
  const sync = () => {
    // A queued or paused cover must not lock the article controls offscreen.
    if (!canPlay()) settleReplay();
    for (const animation of animations) {
      if (animation.playState === 'finished') continue;
      if (!visible || document.hidden) animation.pause();
      else if (animation.playState === 'paused') animation.play();
    }
    void play();
  };
  const replay = () => {
    stop();
    pending = true;
    if (!canPlay()) return;
    return new Promise((resolve) => {
      resolveReplay = resolve;
      void play();
    });
  };
  scope.listen(image, 'load', play);
  scope.listen(document, 'visibilitychange', sync);
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(stack);
    scope.add(() => observer.disconnect());
  }
  scope.add(stop);
  sync();
  return { replay, dispose: scope.dispose };
}
