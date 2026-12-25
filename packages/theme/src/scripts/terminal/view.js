import { createFrameTask } from '../effects/frame-task.js';

export function connectView(state, renderer, { acceptsWheel, inputElement, labels, ownSignal }) {
  const syncWheel = wheelListener(state, draw, { acceptsWheel, ownSignal });
  function draw() {
    if (!state.disposed) {
      state.maxScroll = renderer.draw({
        lines: state.transcript,
        prompt: state.currentPrompt,
        input: state.busy ? labels.loading || '...' : state.input,
        cursor: !state.busy,
        scroll: state.scroll,
        reader: state.reader,
      });
      syncWheel();
    }
  }

  const sizing = observeSize(state, renderer, { syncWheel, ownSignal });
  function setFocused(value) {
    if (state.disposed) {
      return;
    }
    state.focused = Boolean(value);
    if (state.focused) {
      inputElement.focus({ preventScroll: true });
    } else if (document.activeElement === inputElement) {
      inputElement.blur();
    }
    syncWheel();
  }

  document.addEventListener(
    'visibilitychange',
    () => {
      renderer.root.toggleAttribute('data-terminal-paused', document.hidden);
      if (!document.hidden) {
        draw();
      } else {
        syncWheel();
      }
    },
    { signal: ownSignal }
  );

  return {
    draw,
    syncWheel,
    setFocused,
    scheduleResize: sizing.scheduleResize,
    dispose() {
      sizing.dispose();
    },
  };
}

function wheelListener(state, draw, { acceptsWheel, ownSignal }) {
  let wheelListening = false;
  const wheelOptions = { signal: ownSignal, passive: false };
  function onWheel(event) {
    if (
      !state.focused ||
      !state.maxScroll ||
      event.ctrlKey ||
      state.reader ||
      !acceptsWheel(event)
    ) {
      return;
    }
    state.scroll = Math.max(
      0,
      Math.min(state.maxScroll, state.scroll + Math.sign(event.deltaY) * 3)
    );
    event.preventDefault();
    draw();
  }
  function syncWheel() {
    const needed =
      state.focused && !state.reader && state.maxScroll > 0 && !state.disposed && !document.hidden;
    if (needed === wheelListening) {
      return;
    }
    wheelListening = needed;
    if (needed) {
      document.addEventListener('wheel', onWheel, wheelOptions);
    } else {
      document.removeEventListener('wheel', onWheel, wheelOptions);
    }
  }

  return syncWheel;
}

function observeSize(state, renderer, { syncWheel, ownSignal }) {
  let pendingPadding;
  const resizeTask = createFrameTask(() => {
    const next = pendingPadding;
    pendingPadding = undefined;
    resize(next);
  });
  function scheduleResize(nextPadding) {
    if (state.disposed) {
      return;
    }
    if (nextPadding) {
      pendingPadding = { ...pendingPadding, ...nextPadding };
    }
    resizeTask.schedule();
  }
  function resize(nextPadding) {
    if (state.disposed) {
      return;
    }
    renderer.resize(nextPadding);
    state.maxScroll = renderer.maxScroll;
    syncWheel();
  }

  const observer = new ResizeObserver(() => scheduleResize());
  observer.observe(renderer.root);
  window.addEventListener('resize', () => scheduleResize(), { signal: ownSignal, passive: true });

  return {
    scheduleResize,
    dispose() {
      resizeTask.dispose();
      pendingPadding = undefined;
      observer.disconnect();
    },
  };
}
