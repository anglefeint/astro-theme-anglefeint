import assert from 'node:assert/strict';
export async function settle() {
  for (let i = 0; i < 8; i++) {
    await Promise.resolve();
  }
}
export function fixture() {
  const canvases = [],
    paints = [],
    copies = [],
    tasks = new Map(),
    listeners = new Map();
  let next = 0,
    closed = 0;
  const f = {
    canvases,
    paints,
    copies,
    tasks,
    listeners,
    createCanvas() {
      const ctx = {
        measureText: () => ({
          actualBoundingBoxLeft: 2,
          actualBoundingBoxRight: 15,
          actualBoundingBoxAscent: 20,
          actualBoundingBoxDescent: 4,
        }),
        setTransform(...args) {
          this.transform = args;
        },
        clearRect() {},
        drawImage() {},
        fillText(...args) {
          paints.push({
            args,
            font: this.font,
            color: this.fillStyle,
            glow: this.shadowBlur,
            transform: this.transform,
          });
        },
      };
      const canvas = { width: 300, height: 150, getContext: () => ctx };
      canvases.push(canvas);
      return canvas;
    },
    createBitmap: async () => ({
      close() {
        closed++;
      },
    }),
    fonts: {
      ready: Promise.resolve(),
      load: async () => [],
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: (name) => listeners.delete(name),
    },
    target: { drawImage: (...args) => copies.push(args) },
    schedule: (run) => {
      tasks.set(++next, run);
      return next;
    },
    cancel: (id) => tasks.delete(id),
    async one() {
      const [id, run] = tasks.entries().next().value;
      tasks.delete(id);
      await run();
      await settle();
    },
    async drain() {
      let count = 0;
      while (tasks.size) {
        assert(count++ < 100);
        await f.one();
      }
    },
    get closed() {
      return closed;
    },
  };
  return f;
}
