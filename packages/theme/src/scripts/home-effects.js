import { mountHiddenSignals } from '../effects/hidden-signal/hidden-signal.js';
import { initSignalPreview } from './home-signal-preview.js';
import { createEffectScope, mountOptionalEffect } from './effects/lifecycle.js';
import { initHomeMatrix } from './home-matrix.js';
import { createHomeMirror } from './home-mirror.js';
import { initHomeBorderSignal } from './home-border-signal.js';
import { initHomeRabbitDecode } from './home-rabbit-decode.js';
// Shared presentation for the interaction-loaded inline preview and About Oracle.
import '../styles/home-passage.css';

const instances = new WeakMap();

// Page lifecycle belongs here; renderers own only their local resources.
export function initHomeEffects() {
  const canvas = document.getElementById('matrix-bg');
  if (!(canvas instanceof HTMLCanvasElement)) {
    return;
  }
  if (instances.has(canvas)) {
    return instances.get(canvas);
  }
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  mountHiddenSignals(document.querySelectorAll('[data-hidden-signal]'), {
    signal: listeners.signal,
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scope = createEffectScope('home');
  const { border, rain, mirror, rabbits, preview, controls } = mountControls(
    scope,
    canvas,
    listeners.signal
  );
  let frozen = false,
    disposed = false;
  function sync() {
    if (disposed) {
      return;
    }
    canvas.style.display = reduced.matches ? 'none' : '';
    if (frozen || document.hidden) {
      controls.forEach((control) => control.pause());
      return;
    }
    if (reduced.matches) {
      border?.pause();
    } else {
      border?.resume();
    }
    mirror?.resume();
    rabbits?.resume();
    preview?.resume();
    if (reduced.matches) {
      rain?.pause();
    } else {
      rain?.resume();
    }
  }
  function pause() {
    frozen = true;
    controls.forEach((control) => control.pause());
  }
  function resume() {
    frozen = false;
    sync();
  }
  const controller = {
    start: resume,
    resume,
    pause,
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      listeners.abort();
      scope.dispose();
      controls.length = 0;
      instances.delete(canvas);
    },
  };
  instances.set(canvas, controller);
  document.addEventListener('visibilitychange', sync, options);
  reduced.addEventListener('change', sync, options);
  window.addEventListener(
    'pagehide',
    (event) => (event.persisted ? pause() : controller.dispose()),
    options
  );
  window.addEventListener('pageshow', resume, options);
  resume();
  return controller;
}

function mountControls(scope, canvas, signal) {
  function mount(label, init) {
    let control;
    mountOptionalEffect(scope, label, () => {
      control = init();
      return () => control?.dispose();
    });
    return control;
  }
  const border = mount('border signal', initHomeBorderSignal);
  const rain = mount('matrix', () => initHomeMatrix(signal));
  let detachMirror;
  const mirror = mount('mirror', () =>
    createHomeMirror(canvas, { onDispose: () => detachMirror?.() })
  );
  mountOptionalEffect(scope, 'mirror frame subscription', () => {
    if (mirror && rain) {
      detachMirror = rain.subscribeFrame(mirror.draw);
    }
    return () => detachMirror?.();
  });
  const rabbits = mount('rabbit', initHomeRabbitDecode);
  const preview = mount('signal preview', () => initSignalPreview(signal));
  const controls = [rain, mirror, rabbits, preview, border].filter(Boolean);
  return { border, rain, mirror, rabbits, preview, controls };
}
