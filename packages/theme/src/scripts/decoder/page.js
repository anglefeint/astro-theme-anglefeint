import { createDecoderController } from './controller.js';
import { createDecoderClock } from './clock.js';
import { mountDecoderReadings } from './readings.js';
let cleanup;
export function initDecoderPage() {
  cleanup?.();
  const root = document.querySelector('[data-decoder-page]');
  if (!root) return;
  const data = JSON.parse(document.getElementById('decoder-page-labels').textContent);
  const clock = createDecoderClock();
  const controller = createDecoderController(root, data.decoder, clock, data.page);
  controller.start();
  const disposeReadings = mountDecoderReadings(root);
  const onPageHide = () => cleanup?.();
  cleanup = () => {
    window.removeEventListener('pagehide', onPageHide);
    document.removeEventListener('astro:before-swap', onPageHide);
    disposeReadings();
    controller.stop();
    clock.dispose();
  };
  window.addEventListener('pagehide', onPageHide, { once: true });
  document.addEventListener('astro:before-swap', onPageHide, { once: true });
}
