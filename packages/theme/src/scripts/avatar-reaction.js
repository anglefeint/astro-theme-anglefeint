import { createEffectScope } from './effects/lifecycle.js';
import {
  AVATAR_REACTION_POINTER_MEDIA,
  AVATAR_REACTION_MOTION_MEDIA,
} from './avatar-reaction-media.js';

/**
 * One preloaded strip plays in both directions, preserving the current pose.
 * @param {HTMLElement} root
 * @param {HTMLElement} trigger
 * @param {HTMLImageElement} image
 */
export function initAvatarReaction(root, trigger, image) {
  const scope = createEffectScope('avatar reaction');
  const fine = window.matchMedia?.(AVATAR_REACTION_POINTER_MEDIA);
  const motion = window.matchMedia?.(AVATAR_REACTION_MOTION_MEDIA);
  const playback = createPlayback(root, image);
  let preparation = 0;
  let hovered = false;
  let focused = false;

  function eligible() {
    return fine?.matches && motion?.matches;
  }

  function sync() {
    if (!eligible()) {
      playback.clear();
      return;
    }
    playback.update(hovered || focused);
  }

  async function prepare() {
    const revision = ++preparation;
    const source = image.currentSrc;
    if (!eligible() || !image.complete || image.naturalWidth <= 1) {
      return;
    }
    try {
      if (typeof image.decode === 'function') {
        await image.decode();
      }
      if (!scope.disposed && revision === preparation && eligible() && isDecoded(image, source)) {
        root.dataset.avatarReady = 'true';
        hovered = trigger.matches?.(':hover') ?? false;
        focused = trigger.matches?.(':focus-visible') ?? false;
        sync();
      }
    } catch {
      // Leave the original avatar visible if the reaction cannot decode.
    }
  }

  function mediaChanged() {
    delete root.dataset.avatarReady;
    playback.clear();
    void prepare();
  }

  scope.listen(image, 'load', prepare);
  bindActivation(scope, trigger, {
    hover(value) {
      hovered = value;
      sync();
    },
    focus(value) {
      focused = value;
      sync();
    },
  });
  if (fine) {
    scope.listen(fine, 'change', mediaChanged);
  }
  if (motion) {
    scope.listen(motion, 'change', mediaChanged);
  }
  scope.add(playback.clear);
  scope.add(() => delete root.dataset.avatarReady);
  void prepare();
  return () => scope.dispose();
}

function isDecoded(image, source) {
  return source === image.currentSrc && image.complete && image.naturalWidth > 1;
}
function bindActivation(scope, trigger, { hover, focus }) {
  scope.listen(trigger, 'pointerenter', (event) => {
    if (event.pointerType === 'touch') {
      return;
    }
    hover(true);
  });
  scope.listen(trigger, 'pointerleave', () => {
    hover(false);
  });
  scope.listen(trigger, 'focusin', () => {
    focus(trigger.matches?.(':focus-visible') ?? false);
  });
  scope.listen(trigger, 'focusout', () => {
    focus(false);
  });
}

function createPlayback(root, image) {
  let animation;
  let wanted = false;
  return { clear, update };

  function clear() {
    if (animation) {
      animation.onfinish = null;
      animation.cancel();
      animation = undefined;
    }
    wanted = false;
    delete root.dataset.avatarActive;
  }

  function update(active) {
    if (root.dataset.avatarReady !== 'true' || active === wanted) {
      return;
    }
    wanted = active;
    if (!animation && active && typeof image.animate === 'function') {
      animation = image.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-960px)' }],
        { duration: 900, easing: 'steps(15, end)', fill: 'both' }
      );
      animation.pause();
      animation.currentTime = 0;
      animation.onfinish = () => {
        if (animation?.playbackRate < 0 && Number(animation.currentTime ?? 0) <= 0) {
          animation.pause();
          animation.currentTime = 0;
          delete root.dataset.avatarActive;
        }
      };
    }
    if (!animation) {
      return;
    }
    if (!active && Number(animation.currentTime ?? 0) <= 0) {
      animation.pause();
      delete root.dataset.avatarActive;
      return;
    }
    root.dataset.avatarActive = 'true';
    animation.playbackRate = active ? 1 : -1;
    animation.play();
  }
}
