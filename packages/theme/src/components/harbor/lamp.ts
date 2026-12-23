export const lampKey = 'anglefeint:harbor-lamp';
const lampLead = 180;
const duration = 1200;

interface LampScene {
  setDark: (dark: boolean, settled: boolean) => void;
}

function saveLamp(button: HTMLButtonElement, on: boolean) {
  button.setAttribute('aria-checked', String(on));
  try {
    localStorage.setItem(button.dataset.storageKey!, on ? 'on' : 'off');
  } catch {
    // The switch still works for this visit without persistent storage.
  }
}

export function bindStaticLamp(root: HTMLElement) {
  const button = root.querySelector('button')!;
  const toggle = () => saveLamp(button, button.getAttribute('aria-checked') === 'false');
  button.disabled = false;
  button.addEventListener('click', toggle);
  return () => {
    button.removeEventListener('click', toggle);
    button.disabled = true;
  };
}

export function bindLamp(root: HTMLElement, scene: LampScene) {
  const button = root.querySelector('button')!;
  const lit = root.querySelector<HTMLImageElement>('.photos > img')!;
  const night = root.querySelector<HTMLElement>('.night')!;
  const dark = night.querySelector('img')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Fade the entire night scene over an opaque lit scene, including fallback photos.
  const effect = new KeyframeEffect(night, [{ opacity: 0 }, { opacity: 1 }], {
    duration,
    fill: 'both',
  });
  const fade = new Animation(effect, document.timeline);
  let disposed = false;
  let on = button.getAttribute('aria-checked') !== 'false';

  function settle() {
    button.setAttribute('aria-checked', String(on));
    fade.currentTime = on ? 0 : duration;
    scene.setDark(!on, true);
  }

  const sample = () => effect.getComputedTiming().progress ?? 0;
  fade.onfinish = () => {
    if (sample() === Number(!on)) scene.setDark(!on, true);
  };

  function transition() {
    const position = sample();
    const delay = on ? lampLead : 0;
    const span = duration - delay;
    const progress = on ? 1 - position : position;
    const settled = reduced.matches || progress === 1;
    scene.setDark(!on, settled);
    effect.updateTiming({ direction: on ? 'reverse' : 'normal', delay, duration: span });
    if (settled) {
      fade.pause();
      fade.currentTime = duration;
    } else {
      // Only a fresh power-up needs the bulb lead. Reverse mid-fade in place.
      fade.currentTime = progress === 0 ? 0 : delay + progress * span;
      fade.play();
    }
  }

  function toggle() {
    on = !on;
    button.dataset.toggled = '';
    saveLamp(button, on);
    transition();
  }

  button.disabled = true;
  settle();
  button.addEventListener('click', toggle);
  reduced.addEventListener('change', transition);
  void dark.decode().then(
    () => {
      if (!disposed) button.disabled = false;
    },
    () => {
      if (disposed || on) return;
      on = true;
      settle();
    }
  );
  return {
    lit,
    dark,
    sample,
    dispose() {
      disposed = true;
      button.disabled = true;
      delete button.dataset.toggled;
      button.removeEventListener('click', toggle);
      reduced.removeEventListener('change', transition);
      fade.onfinish = null;
      fade.cancel();
    },
  };
}
