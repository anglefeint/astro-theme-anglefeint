import { initHeroSignal } from './hero/index.js';
import { initNetworkCanvas } from './network-canvas.js';
import { initPostInteractions } from './interactions.js';
import { initRedQueenTv } from './red-queen-tv.js';
import { createEffectScope, mountOptionalEffect } from '../effects/lifecycle.js';

/** Replace only motion-dependent resources; reading controls keep their state. */
export function initArticleMotion() {
  const scope = createEffectScope('article-motion-preference');
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let motion, reduced;
  function sync() {
    const next = Boolean(preference?.matches);
    if (scope.disposed || (motion && next === reduced)) {
      return;
    }
    motion?.dispose();
    reduced = next;
    const group = createEffectScope('article-motion');
    motion = group;
    function mount(label, init) {
      return mountOptionalEffect(group, label, () => init(next));
    }
    let hero;
    mount('hero', (reduced) => {
      hero = initHeroSignal(reduced);
      return hero?.dispose;
    });
    mount('interactions', (reduced) => initPostInteractions(reduced, hero?.replay));
    function startNetwork() {
      return mount('network', initNetworkCanvas);
    }
    function startTv() {
      return mount('red queen', initRedQueenTv);
    }
    if (typeof window.requestIdleCallback === 'function') {
      group.requestIdleCallback(
        () => {
          startNetwork();
          group.requestIdleCallback(startTv, { timeout: 2200 });
        },
        { timeout: 1200 }
      );
    } else {
      group.setTimeout(startTv, 460);
      function afterLoad() {
        group.setTimeout(startNetwork, 120);
      }
      if (document.readyState === 'complete') {
        afterLoad();
      } else {
        group.listen(window, 'load', afterLoad, { once: true });
      }
    }
  }
  scope.add(() => motion?.dispose());
  try {
    if (preference) {
      scope.listen(preference, 'change', sync);
    }
    // A cached page may miss preference events while its document is frozen.
    scope.listen(window, 'pageshow', sync);
    sync();
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return scope.dispose;
}
