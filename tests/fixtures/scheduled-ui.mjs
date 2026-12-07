export function installFrameQueue(viewport) {
  const frames = new Map();
  let serial = 0;
  viewport.requestAnimationFrame = (callback) => {
    frames.set(++serial, callback);
    return serial;
  };
  viewport.cancelAnimationFrame = (id) => frames.delete(id);
  return {
    frames,
    flushFrames() {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach((callback) => callback());
    },
  };
}
