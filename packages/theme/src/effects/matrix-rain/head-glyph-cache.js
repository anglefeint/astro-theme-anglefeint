import { createHeadGlyphAtlas } from './head-glyph-atlas.js';
import { sameGlyphGrid } from './glyph-phases.js';

// Yield a frame between batches, even when several idle callbacks would fit in one idle period.
const requestIdle = (run) => {
  const task = { frame: null, idle: null };
  task.frame = globalThis.requestAnimationFrame(() => {
    task.frame = null;
    task.idle = globalThis.requestIdleCallback
      ? globalThis.requestIdleCallback(run, { timeout: 250 })
      : globalThis.setTimeout(run, 0);
  });
  return task;
};
const cancelIdle = (task) => {
  if (task.frame !== null) globalThis.cancelAnimationFrame(task.frame);
  if (task.idle !== null) {
    if (globalThis.cancelIdleCallback) globalThis.cancelIdleCallback(task.idle);
    else globalThis.clearTimeout(task.idle);
  }
};

// Own font readiness, round-robin batch scheduling and cleanup; the renderer owns motion.
export function createHeadGlyphCache({
  characters,
  fontFamily,
  fonts = globalThis.document?.fonts,
  createCanvas = () => globalThis.document?.createElement('canvas'),
  createBitmap = globalThis.createImageBitmap?.bind(globalThis),
  schedule = requestIdle,
  cancel = cancelIdle,
}) {
  const atlases = new Map();
  let jobs = [],
    styleValues = [],
    dpr = 1,
    ready = false,
    active = false,
    disposed = false;
  let generation = 0,
    fontEpoch = 0,
    task = null,
    preparing = null,
    cursor = 0;
  function cancelPending() {
    generation++;
    if (task !== null) cancel(task);
    task = null;
  }
  function clear() {
    cancelPending();
    preparing = null;
    jobs.forEach((job) => job.atlas?.dispose());
    jobs = [];
    atlases.clear();
  }
  function build() {
    if (
      !active ||
      !ready ||
      disposed ||
      task !== null ||
      preparing ||
      !Number.isFinite(dpr) ||
      dpr < 1 ||
      dpr > 2 ||
      !Number.isInteger(dpr * 4)
    )
      return;
    let job;
    for (let i = 0; i < jobs.length; i++) {
      const candidate = jobs[cursor++ % jobs.length];
      if (!candidate.attempted || candidate.atlas?.pending) {
        job = candidate;
        break;
      }
    }
    if (!job) return;
    const ticket = generation;
    task = schedule(async () => {
      if (disposed || ticket !== generation) return;
      task = null;
      const operation = {};
      preparing = operation;
      try {
        if (!job.attempted) {
          job.attempted = true;
          job.atlas = createHeadGlyphAtlas({
            ...job.style,
            characters,
            dpr,
            createCanvas,
            createBitmap,
          });
        }
        await job.atlas?.prepareBatch();
      } catch {
        job.atlas?.dispose();
        job.atlas = undefined;
        // Optional allocation/bitmap failures retain native heads until invalidation.
      } finally {
        if (preparing === operation) {
          preparing = null;
          build();
        }
      }
    });
  }
  function invalidate() {
    fontEpoch++;
    ready = false;
    clear();
  }
  function prepare() {
    if (!active || disposed || !fonts?.load) return;
    invalidate();
    const ticket = fontEpoch;
    Promise.resolve(fonts.ready)
      .then(() => {
        if (disposed || ticket !== fontEpoch) return false;
        return fonts.load(`32px ${fontFamily}`, characters).then(() => true);
      })
      .then((loaded) => {
        if (!loaded || disposed || ticket !== fontEpoch) return;
        ready = true;
        resetJobs();
        build();
      })
      .catch(() => {});
  }
  function resetJobs() {
    jobs = styleValues.map((style) => ({ style, attempted: false, atlas: undefined }));
    cursor = 0;
    atlases.clear();
    styles.forEach((style, index) => atlases.set(style, jobs[index]));
  }
  let styles = [];
  fonts?.addEventListener?.('loading', invalidate);
  fonts?.addEventListener?.('loadingdone', prepare);
  return {
    configure(nextStyles, nextDpr) {
      if (disposed) return;
      const unchanged =
        dpr === nextDpr &&
        nextStyles.length === styleValues.length &&
        nextStyles.every((style, index) => {
          const previous = styleValues[index];
          return (
            style.font === previous.font &&
            style.color === previous.color &&
            style.glow === previous.glow &&
            sameGlyphGrid(style.pixelGrid, previous.pixelGrid)
          );
        });
      if (unchanged) {
        styles = [...nextStyles];
        atlases.clear();
        styles.forEach((style, index) => {
          if (jobs[index]) atlases.set(style, jobs[index]);
        });
        build();
        return;
      }
      clear();
      styles = [...nextStyles];
      styleValues = nextStyles.map(({ font, color, glow, pixelGrid }) => ({
        font,
        color,
        glow,
        pixelGrid: pixelGrid ? { ...pixelGrid } : undefined,
      }));
      dpr = nextDpr;
      resetJobs();
      build();
    },
    draw(target, glyph, x, y, style) {
      if (!active || disposed) return false;
      const drawn = atlases.get(style)?.atlas?.draw(target, glyph, x, y) ?? false;
      if (!drawn) build();
      return drawn;
    },
    resume() {
      if (active || disposed) return;
      active = true;
      if (ready) build();
      else prepare();
    },
    pause() {
      if (!active) return;
      active = false;
      cancelPending();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      fontEpoch++;
      clear();
      styles = [];
      styleValues = [];
      fonts?.removeEventListener?.('loading', invalidate);
      fonts?.removeEventListener?.('loadingdone', prepare);
    },
  };
}
