import { createFrameTask } from '../effects/frame-task.js';

export function connectView(
  state,
  renderer,
  { interactive, acceptsWheel = () => true, inputElement, labels, ownSignal }
) {
  const syncWheel = wheelListener(state, draw, { interactive, acceptsWheel, ownSignal });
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

  const sizing = observeSize(state, renderer, { draw, syncWheel, ownSignal });
  function setFocused(value) {
    if (state.disposed) {
      return;
    }
    state.focused = interactive && Boolean(value);
    if (state.focused) {
      inputElement?.focus({ preventScroll: true });
    } else if (inputElement && document.activeElement === inputElement) {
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
    resize: sizing.resize,
    scheduleResize: sizing.scheduleResize,
    dispose() {
      syncWheel();
      sizing.dispose();
    },
  };
}

function wheelListener(state, draw, { interactive, acceptsWheel, ownSignal }) {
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
      interactive &&
      state.focused &&
      !state.reader &&
      state.maxScroll > 0 &&
      !state.disposed &&
      !document.hidden;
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

function observeSize(state, renderer, { draw, syncWheel, ownSignal }) {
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
    if (renderer.resize(nextPadding)) {
      draw();
    } else {
      state.maxScroll = renderer.maxScroll;
    }
    syncWheel();
  }

  const observer =
    typeof ResizeObserver === 'function' ? new ResizeObserver(() => scheduleResize()) : null;
  observer?.observe(renderer.root);
  window.addEventListener('resize', () => scheduleResize(), { signal: ownSignal, passive: true });

  return {
    resize,
    scheduleResize,
    dispose() {
      resizeTask.dispose();
      pendingPadding = undefined;
      observer?.disconnect();
    },
  };
}
