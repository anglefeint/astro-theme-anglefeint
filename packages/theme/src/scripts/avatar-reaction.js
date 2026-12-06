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
  const eligible = () => fine?.matches && motion?.matches;
  let preparation = 0;
  let animation;
  let hovered = false;
  let focused = false;
  let wanted = false;

  const clear = () => {
    if (animation) {
      animation.onfinish = null;
      animation.cancel();
      animation = undefined;
    }
    wanted = false;
    delete root.dataset.avatarActive;
  };
  const sync = () => {
    if (!eligible()) {
      clear();
      return;
    }
    const active = hovered || focused;
    if (root.dataset.avatarReady !== 'true' || active === wanted) return;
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
    if (!animation) return;
    if (!active && Number(animation.currentTime ?? 0) <= 0) {
      animation.pause();
      delete root.dataset.avatarActive;
      return;
    }
    root.dataset.avatarActive = 'true';
    animation.playbackRate = active ? 1 : -1;
    animation.play();
  };

  const prepare = async () => {
    const revision = ++preparation;
    const source = image.currentSrc;
    if (!eligible() || !image.complete || image.naturalWidth <= 1) return;
    try {
      if (typeof image.decode === 'function') await image.decode();
      if (
        !scope.disposed &&
        revision === preparation &&
        eligible() &&
        source === image.currentSrc &&
        image.complete &&
        image.naturalWidth > 1
      ) {
        root.dataset.avatarReady = 'true';
        hovered = trigger.matches?.(':hover') ?? false;
        focused = trigger.matches?.(':focus-visible') ?? false;
        sync();
      }
    } catch {
      // Leave the original avatar visible if the reaction cannot decode.
    }
  };
  scope.listen(image, 'load', prepare);
  scope.listen(trigger, 'pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    hovered = true;
    sync();
  });
  scope.listen(trigger, 'pointerleave', () => {
    hovered = false;
    sync();
  });
  scope.listen(trigger, 'focusin', () => {
    focused = trigger.matches?.(':focus-visible') ?? false;
    sync();
  });
  scope.listen(trigger, 'focusout', () => {
    focused = false;
    sync();
  });
  const mediaChanged = () => {
    delete root.dataset.avatarReady;
    clear();
    void prepare();
  };
  if (fine) scope.listen(fine, 'change', mediaChanged);
  if (motion) scope.listen(motion, 'change', mediaChanged);
  scope.add(clear);
  scope.add(() => delete root.dataset.avatarReady);
  void prepare();
  return () => scope.dispose();
}
