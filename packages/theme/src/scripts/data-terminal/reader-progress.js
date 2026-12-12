import { transferProgress, byteSize } from './transfer-progress.js';

// Animate presentation separately from network bytes. Only rendered content can reach 100%.
export function createReaderProgress({
  meter,
  detail,
  activity,
  minimumDuration = 1000,
  now = () => performance.now(),
  request = window.requestAnimationFrame.bind(window),
  cancel = window.cancelAnimationFrame.bind(window),
  reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
}) {
  let phase, started, previous, ticket, completion, finishStart, finishFrom, finishDuration;
  let target = 0;
  const stop = () => {
    if (ticket !== undefined) cancel(ticket);
    ticket = undefined;
    completion?.(false);
    completion = undefined;
  };
  const tick = () => {
    ticket = undefined;
    const time = now();
    if (phase === 'finishing') {
      const fraction = Math.min(1, (time - finishStart) / finishDuration);
      meter.value =
        reducedMotion && fraction < 1 ? finishFrom : finishFrom + (100 - finishFrom) * fraction;
      // Keep the completed bar visible briefly before the document replaces it.
      if (fraction === 1 && time >= finishStart + finishDuration + 80) {
        phase = 'ready';
        activity.hidden = true;
        const resolve = completion;
        completion = undefined;
        resolve?.(true);
        return;
      }
    } else {
      // Cap the early sweep so cached documents still receive a readable transition.
      const elapsed = time - started;
      // Presentation activity starts before response headers, including opaque iframe/image loads.
      // This curve is not a byte percentage and never completes without a readiness event.
      const waiting = 88 * (1 - Math.exp(-elapsed / 4500));
      const capped = Math.min(Math.max(target, waiting), (elapsed / minimumDuration) * 100);
      meter.value +=
        (capped - meter.value) * (reducedMotion ? 1 : Math.min(1, (time - previous) / 120));
    }
    previous = time;
    if (['receiving', 'processing', 'rendering', 'finishing'].includes(phase))
      ticket = request(tick);
  };
  const animate = () => {
    if (ticket === undefined) {
      previous = now();
      ticket = request(tick);
    }
  };
  return {
    reset() {
      stop();
      phase = 'receiving';
      started = now();
      target = 0;
      meter.max = 100;
      meter.value = 0;
      meter.hidden = false;
      detail.textContent = '';
      activity.hidden = false;
      animate();
    },
    receive(loaded, total) {
      if (phase !== 'receiving') return;
      const progress = transferProgress(loaded, total);
      target = Math.max(target, (progress.percent ?? 0) * 0.9);
      activity.hidden = progress.percent !== undefined;
      if (progress.percent === 100) {
        phase = 'processing';
        activity.hidden = false;
      }
      detail.textContent = progress.total
        ? `${byteSize(progress.loaded)} / ${byteSize(progress.total)}`
        : progress.loaded
          ? byteSize(progress.loaded)
          : '';
      animate();
      return phase;
    },
    rendering() {
      if (['ready', 'failed'].includes(phase)) this.reset();
      stop();
      phase = 'rendering';
      activity.hidden = false;
      detail.textContent = '';
      // Rendering has no measurable percentage; preserve the current sweep.
      animate();
    },
    failed() {
      stop();
      phase = 'failed';
      meter.value = 0;
      meter.hidden = true;
      detail.textContent = '';
      activity.hidden = true;
    },
    ready() {
      stop();
      phase = 'finishing';
      finishStart = now();
      finishFrom = meter.value;
      finishDuration = Math.max(180, minimumDuration - (finishStart - started));
      meter.hidden = false;
      const promise = new Promise((resolve) => {
        completion = resolve;
      });
      animate();
      return promise;
    },
    dispose() {
      stop();
      phase = 'disposed';
    },
  };
}
