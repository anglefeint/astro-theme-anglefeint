import { createHeadGlyphAtlas } from './head-glyph-atlas.js';
import { sameGlyphGrid } from './glyph-phases.js';

// Yield a frame between batches, even when several idle callbacks would fit in one idle period.

function requestIdle(run) {
  const task = { frame: null, idle: null };
  task.frame = globalThis.requestAnimationFrame(() => {
    task.frame = null;
    task.idle = globalThis.requestIdleCallback
      ? globalThis.requestIdleCallback(run, { timeout: 250 })
      : globalThis.setTimeout(run, 0);
  });
  return task;
}
function cancelIdle(task) {
  if (task.frame !== null) {
    globalThis.cancelAnimationFrame(task.frame);
  }
  if (task.idle !== null) {
    if (globalThis.cancelIdleCallback) {
      globalThis.cancelIdleCallback(task.idle);
    } else {
      globalThis.clearTimeout(task.idle);
    }
  }
}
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
  const state = {
    atlases: new Map(),
    jobs: [],
    styles: [],
    styleValues: [],
    dpr: 1,
    ready: false,
    active: false,
    disposed: false,
    generation: 0,
    fontEpoch: 0,
    task: null,
    preparing: null,
    cursor: 0,
  };
  const queue = createQueue(state, { characters, createCanvas, createBitmap, schedule, cancel });
  const { build, clear, cancelPending } = queue;

  const { prepare, dispose: stopFonts } = watchFonts(state, queue, {
    fonts,
    fontFamily,
    characters,
  });
  const drawHead = createHeadDrawer(state, build);
  return {
    configure(nextStyles, nextDpr) {
      if (state.disposed) {
        return;
      }

      configureStyles(state, nextStyles, nextDpr, queue);
    },
    draw(target, glyph, ...placement) {
      const [x, y, style] = placement;
      return drawHead(target, { c: glyph, y }, { x, head: style });
    },
    drawHead,
    resume() {
      if (state.active || state.disposed) {
        return;
      }
      state.active = true;
      if (state.ready) {
        build();
      } else {
        prepare();
      }
    },
    pause() {
      if (!state.active) {
        return;
      }
      state.active = false;
      cancelPending();
    },
    dispose() {
      if (state.disposed) {
        return;
      }
      state.disposed = true;
      state.fontEpoch++;
      clear();
      state.styles = [];
      state.styleValues = [];

      stopFonts();
    },
  };
}

function watchFonts(state, { build, clear }, { fonts, fontFamily, characters }) {
  function invalidate() {
    state.fontEpoch++;
    state.ready = false;
    clear();
  }
  function prepare() {
    if (!state.active || state.disposed || !fonts?.load) {
      return;
    }
    invalidate();
    const ticket = state.fontEpoch;
    Promise.resolve(fonts.ready)
      .then(() => {
        if (state.disposed || ticket !== state.fontEpoch) {
          return false;
        }
        return fonts.load(`32px ${fontFamily}`, characters).then(() => true);
      })
      .then((loaded) => {
        if (!loaded || state.disposed || ticket !== state.fontEpoch) {
          return;
        }
        state.ready = true;
        resetJobs(state);
        build();
      })
      .catch(() => {});
  }

  fonts?.addEventListener?.('loading', invalidate);
  fonts?.addEventListener?.('loadingdone', prepare);

  return {
    prepare,
    dispose() {
      fonts?.removeEventListener?.('loading', invalidate);
      fonts?.removeEventListener?.('loadingdone', prepare);
    },
  };
}
function configureStyles(state, nextStyles, nextDpr, { build, clear }) {
  const unchanged =
    state.dpr === nextDpr &&
    nextStyles.length === state.styleValues.length &&
    nextStyles.every((style, index) => {
      const previous = state.styleValues[index];
      return (
        style.font === previous.font &&
        style.color === previous.color &&
        style.glow === previous.glow &&
        sameGlyphGrid(style.pixelGrid, previous.pixelGrid)
      );
    });
  if (unchanged) {
    state.styles = [...nextStyles];
    state.atlases.clear();
    state.styles.forEach((style, index) => {
      if (state.jobs[index]) {
        state.atlases.set(style, state.jobs[index]);
      }
    });
    build();
    return;
  }
  clear();
  state.styles = [...nextStyles];
  state.styleValues = nextStyles.map(({ font, color, glow, pixelGrid }) => ({
    font,
    color,
    glow,
    pixelGrid: pixelGrid ? { ...pixelGrid } : undefined,
  }));
  state.dpr = nextDpr;
  resetJobs(state);
  build();
}
function resetJobs(state) {
  state.jobs = state.styleValues.map((style) => ({ style, attempted: false, atlas: undefined }));
  state.cursor = 0;
  state.atlases.clear();
  state.styles.forEach((style, index) => state.atlases.set(style, state.jobs[index]));
}

function createQueue(state, { characters, createCanvas, createBitmap, schedule, cancel }) {
  function cancelPending() {
    state.generation++;
    if (state.task !== null) {
      cancel(state.task);
    }
    state.task = null;
  }
  function clear() {
    cancelPending();
    state.preparing = null;
    state.jobs.forEach((job) => job.atlas?.dispose());
    state.jobs = [];
    state.atlases.clear();
  }
  function build() {
    if (
      !state.active ||
      !state.ready ||
      state.disposed ||
      state.task !== null ||
      state.preparing ||
      !Number.isFinite(state.dpr) ||
      state.dpr < 1 ||
      state.dpr > 2 ||
      !Number.isInteger(state.dpr * 4)
    ) {
      return;
    }

    const job = nextJob(state);
    if (!job) {
      return;
    }
    const ticket = state.generation;
    state.task = schedule(async () => {
      if (state.disposed || ticket !== state.generation) {
        return;
      }
      state.task = null;
      const operation = {};
      state.preparing = operation;
      try {
        if (!job.attempted) {
          job.attempted = true;
          job.atlas = createHeadGlyphAtlas({
            ...job.style,
            characters,
            dpr: state.dpr,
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
        if (state.preparing === operation) {
          state.preparing = null;
          build();
        }
      }
    });
  }

  return { build, clear, cancelPending };
}
function nextJob(state) {
  let job;
  for (let i = 0; i < state.jobs.length; i++) {
    const candidate = state.jobs[state.cursor++ % state.jobs.length];
    if (!candidate.attempted || candidate.atlas?.pending) {
      job = candidate;
      break;
    }
  }

  return job;
}

function createHeadDrawer(state, build) {
  return function drawHead(target, { c: glyph, y }, { x, head: style }) {
    if (!state.active || state.disposed) {
      return false;
    }
    const drawn = state.atlases.get(style)?.atlas?.draw(target, glyph, x, y) ?? false;
    if (!drawn) {
      build();
    }
    return drawn;
  };
}
