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
  let phase;
  const sweep = createSweep(
    meter,
    { minimumDuration, now, request, cancel, reducedMotion },
    completed
  );

  function completed() {
    phase = 'ready';
    activity.hidden = true;
  }

  return {
    reset() {
      sweep.reset();
      phase = 'receiving';
      meter.max = 100;
      meter.value = 0;
      meter.hidden = false;
      detail.textContent = '';
      activity.hidden = false;
      sweep.animate();
    },
    receive(loaded, total) {
      if (phase !== 'receiving') {
        return;
      }
      const progress = transferProgress(loaded, total);
      sweep.advance(progress.percent ?? 0);
      activity.hidden = progress.percent !== undefined;
      if (progress.percent === 100) {
        phase = 'processing';
        activity.hidden = false;
      }
      detail.textContent = formatTransfer(progress);
      sweep.animate();
      return phase;
    },
    rendering() {
      if (['ready', 'failed'].includes(phase)) {
        this.reset();
      }
      sweep.stop();
      phase = 'rendering';
      activity.hidden = false;
      detail.textContent = '';
      // Rendering has no measurable percentage; preserve the current sweep.
      sweep.animate();
    },
    failed() {
      sweep.stop();
      phase = 'failed';
      meter.value = 0;
      meter.hidden = true;
      detail.textContent = '';
      activity.hidden = true;
    },
    ready() {
      sweep.stop();
      phase = 'finishing';
      return sweep.finish();
    },
    dispose() {
      sweep.stop();
      phase = 'disposed';
    },
  };
}

function formatTransfer({ loaded, total }) {
  if (total) {
    return `${byteSize(loaded)} / ${byteSize(total)}`;
  }
  return loaded ? byteSize(loaded) : '';
}

function createSweep(meter, { minimumDuration, now, request, cancel, reducedMotion }, completed) {
  let started, previous, ticket, completion, finishStart, finishFrom, finishDuration;
  let target = 0;

  return { stop, animate, finish, reset, advance };
  function reset() {
    stop();
    started = now();
    target = 0;
  }
  function advance(percent) {
    target = Math.max(target, percent * 0.9);
  }
  function finish() {
    finishStart = now();
    finishFrom = meter.value;
    finishDuration = Math.max(180, minimumDuration - (finishStart - started));
    meter.hidden = false;
    const promise = new Promise((resolve) => {
      completion = resolve;
    });
    animate();
    return promise;
  }
  function stop() {
    if (ticket !== undefined) {
      cancel(ticket);
    }
    ticket = undefined;
    completion?.(false);
    completion = undefined;
  }
  function tick() {
    if (ticket === undefined) {
      return;
    }
    ticket = undefined;
    const time = now();
    if (completion) {
      const fraction = Math.min(1, (time - finishStart) / finishDuration);
      meter.value =
        reducedMotion && fraction < 1 ? finishFrom : finishFrom + (100 - finishFrom) * fraction;
      // Keep the completed bar visible briefly before the document replaces it.
      if (fraction === 1 && time >= finishStart + finishDuration + 80) {
        completed();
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
    ticket = request(tick);
  }
  function animate() {
    if (ticket === undefined) {
      previous = now();
      ticket = request(tick);
    }
  }
}
