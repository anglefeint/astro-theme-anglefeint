import test from 'node:test';
import assert from 'node:assert/strict';
import { initAvatarReaction } from '../packages/theme/src/scripts/avatar-reaction.js';

async function fixture(run, options = {}) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const fine = new globalThis.EventTarget();
  const motion = new globalThis.EventTarget();
  fine.matches = options.fine ?? true;
  motion.matches = options.motion ?? true;
  const window = new globalThis.EventTarget();
  window.matchMedia = (query) => (query.includes('pointer') ? fine : motion);
  globalThis.window = window;
  const root = { dataset: {} };
  const trigger = new globalThis.EventTarget();
  const state = { hover: false, focus: false };
  trigger.matches = (selector) => (selector === ':hover' ? state.hover : state.focus);
  const image = new globalThis.EventTarget();
  image.complete = true;
  image.naturalWidth = options.width ?? 128;
  image.currentSrc = options.source ?? '/reaction.png';
  let decodes = 0;
  image.decode = async () => {
    decodes++;
    await options.decode?.();
  };
  const animations = [];
  image.animate = (frames, options) => {
    assert.equal(options.duration, 900);
    assert.equal(options.easing, 'steps(15, end)');
    assert.equal(frames[1].transform, 'translateY(-960px)');
    const animation = {
      currentTime: 0,
      playbackRate: 1,
      playCalls: 0,
      cancelled: false,
      pause() {},
      play() {
        this.playCalls++;
      },
      cancel() {
        this.cancelled = true;
      },
      onfinish: null,
    };
    animations.push(animation);
    return animation;
  };
  function event(name) {
    const event = new globalThis.Event(name);
    Object.defineProperty(event, 'pointerType', { value: 'mouse' });
    trigger.dispatchEvent(event);
  }
  const dispose = initAvatarReaction(root, trigger, image);
  try {
    await Promise.resolve();
    await Promise.resolve();
    await run({
      root,
      state,
      animations,
      motion,
      fine,
      image,
      event,
      dispose,
      decodes: () => decodes,
    });
  } finally {
    dispose();
    if (original) {
      Object.defineProperty(globalThis, 'window', original);
    } else {
      delete globalThis.window;
    }
  }
}

test('hover plays forward, holds smile, and leaves through the full reverse before restoring idle', async () => {
  await fixture(({ root, state, animations, event }) => {
    assert.equal(root.dataset.avatarReady, 'true');
    state.hover = true;
    event('pointerenter');
    const animation = animations[0];
    assert.equal(root.dataset.avatarActive, 'true');
    animation.currentTime = 900;
    animation.onfinish();
    assert.equal(root.dataset.avatarActive, 'true');
    state.hover = false;
    event('pointerleave');
    assert.equal(animation.playbackRate, -1);
    assert.equal(animation.currentTime, 900);
    assert.equal(root.dataset.avatarActive, 'true');
    animation.currentTime = 0;
    animation.onfinish();
    assert.equal(root.dataset.avatarActive, undefined);
  });
});

test('rapid enter/leave reverses from the current pose and pointer exit preserves keyboard focus', async () => {
  await fixture(({ root, state, animations, event }) => {
    state.hover = true;
    event('pointerenter');
    const animation = animations[0];
    animation.currentTime = 300;
    state.hover = false;
    event('pointerleave');
    assert.equal(animation.currentTime, 300);
    assert.equal(animation.playbackRate, -1);
    animation.currentTime = 210;
    state.hover = true;
    event('pointerenter');
    assert.equal(animation.currentTime, 210);
    assert.equal(animation.playbackRate, 1);
    assert.equal(animations.length, 1);
    state.focus = true;
    event('focusin');
    state.hover = false;
    event('pointerleave');
    assert.equal(animation.playbackRate, 1);
    state.focus = false;
    event('focusout');
    assert.equal(animation.playbackRate, -1);
    assert.equal(root.dataset.avatarActive, 'true');
    // A stale forward finish must not hide a reverse that is still in progress.
    animation.onfinish();
    assert.equal(root.dataset.avatarActive, 'true');
  });
});

test('zero-progress exit does not jump to the smile, and reduced motion/disposal cancel playback', async () => {
  await fixture(async ({ root, state, animations, motion, event, dispose }) => {
    state.hover = true;
    event('pointerenter');
    state.hover = false;
    event('pointerleave');
    assert.equal(root.dataset.avatarActive, undefined);
    state.hover = true;
    event('pointerenter');
    motion.matches = false;
    motion.dispatchEvent(new globalThis.Event('change'));
    assert.equal(root.dataset.avatarActive, undefined);
    assert.equal(animations[0].cancelled, true);
    motion.matches = true;
    motion.dispatchEvent(new globalThis.Event('change'));
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(animations.length, 2);
    dispose();
    assert.equal(animations[1].cancelled, true);
    assert.equal(root.dataset.avatarReady, undefined);
    assert.equal(root.dataset.avatarActive, undefined);
  });
});

test('ineligible devices and the transparent fallback skip decoding and playback', async () => {
  for (const options of [{ fine: false }, { motion: false }, { width: 1 }]) {
    await fixture(({ root, animations, event, decodes }) => {
      event('pointerenter');
      assert.equal(decodes(), 0);
      assert.equal(root.dataset.avatarReady, undefined);
      assert.equal(animations.length, 0);
    }, options);
  }
});

test('eligible source load prepares the image and respects an existing hover', async () => {
  await fixture(
    async ({ root, state, fine, image, animations, decodes }) => {
      state.hover = true;
      fine.matches = true;
      fine.dispatchEvent(new globalThis.Event('change'));
      assert.equal(decodes(), 0);
      image.naturalWidth = 128;
      image.currentSrc = '/reaction.png';
      image.dispatchEvent(new globalThis.Event('load'));
      await Promise.resolve();
      await Promise.resolve();
      assert.equal(root.dataset.avatarReady, 'true');
      assert.equal(animations.length, 1);
    },
    { fine: false, width: 1, source: 'data:image/svg+xml,fallback' }
  );
});

test('media changes, source changes and disposal invalidate pending decoding', async () => {
  for (const invalidation of ['media', 'source', 'dispose']) {
    let finish;
    const decoding = new Promise((resolve) => {
      finish = resolve;
    });
    await fixture(
      async ({ root, motion, image, dispose }) => {
        if (invalidation === 'media') {
          motion.matches = false;
          motion.dispatchEvent(new globalThis.Event('change'));
        } else if (invalidation === 'source') {
          image.currentSrc = 'data:image/svg+xml,fallback';
        } else {
          dispose();
        }
        finish();
        await Promise.resolve();
        await Promise.resolve();
        assert.equal(root.dataset.avatarReady, undefined);
      },
      { decode: () => decoding }
    );
  }
});

test('decode failure retains the idle avatar', async () => {
  await fixture(
    async ({ root, animations, event }) => {
      await Promise.resolve();
      event('pointerenter');
      assert.equal(root.dataset.avatarReady, undefined);
      assert.equal(animations.length, 0);
    },
    { decode: () => Promise.reject(new Error('decode failed')) }
  );
});
