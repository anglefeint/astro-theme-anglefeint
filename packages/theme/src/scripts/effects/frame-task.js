// One pending callback; callers keep the latest inputs in their own state.
export function createFrameTask(callback, viewport = window) {
  let frame = 0,
    disposed = false;
  return {
    schedule() {
      if (disposed || frame) {
        return;
      }
      frame = viewport.requestAnimationFrame(() => {
        frame = 0;
        if (!disposed) {
          callback();
        }
      });
    },
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      viewport.cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
