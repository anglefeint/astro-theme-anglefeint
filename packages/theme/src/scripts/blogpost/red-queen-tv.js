import { mountRedQueen } from '../../effects/red-queen/red-queen.js';
import { createEffectScope } from '../effects/lifecycle.js';

// Article CSS hides this placement at <=1300px; inline players have no such policy.
export const ARTICLE_RED_QUEEN_MEDIA = '(width > 1300px)';
export function initRedQueenTv(prefersReducedMotion) {
  const root = document.querySelector('.rq-tv[data-placement="article"]');
  if (!root) {
    return () => {};
  }
  if (prefersReducedMotion) {
    return mountRedQueen(root, { reducedMotion: true });
  }
  const scope = createEffectScope('article-red-queen');
  const media = window.matchMedia(ARTICLE_RED_QUEEN_MEDIA);
  let disposePlayer;
  function sync() {
    if (scope.disposed) {
      return;
    }
    if (media.matches) {
      disposePlayer ??= mountRedQueen(root, { reducedMotion: false, autoPlay: true });
    } else {
      disposePlayer?.();
      disposePlayer = undefined;
    }
  }
  scope.add(() => disposePlayer?.());
  scope.listen(media, 'change', sync);
  scope.listen(window, 'pageshow', sync);
  try {
    sync();
  } catch (error) {
    scope.dispose();
    throw error;
  }
  return scope.dispose;
}
