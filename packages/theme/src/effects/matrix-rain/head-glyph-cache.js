import { createHeadGlyphAtlas } from './head-glyph-atlas.js';

const requestIdle = (run) =>
  globalThis.requestIdleCallback
    ? globalThis.requestIdleCallback(run, { timeout: 250 })
    : globalThis.setTimeout(run, 0);
const cancelIdle = (id) =>
  globalThis.cancelIdleCallback ? globalThis.cancelIdleCallback(id) : globalThis.clearTimeout(id);

// Owns readiness, bounded per-layer atlases and cleanup; the renderer owns motion.
export function createHeadGlyphCache({
  characters,
  fontFamily,
  fonts = globalThis.document?.fonts,
  createCanvas = () => globalThis.document?.createElement('canvas'),
  schedule = requestIdle,
  cancel = cancelIdle,
}) {
  const atlases = new Map();
  let styles = [],
    styleValues = [],
    dpr = 1,
    ready = false,
    active = false,
    disposed = false;
  let generation = 0,
    fontEpoch = 0,
    task = null;
  function cancelPending() {
    generation++;
    if (task !== null) cancel(task);
    task = null;
  }
  function clear() {
    cancelPending();
    atlases.forEach((atlas) => atlas.dispose());
    atlases.clear();
  }
  function build() {
    if (!active || !ready || disposed || !Number.isInteger(dpr) || dpr < 1 || dpr > 2) return;
    const ticket = generation;
    let index = 0;
    const next = () => {
      while (index < styles.length && atlases.has(styles[index])) index++;
      if (!active || disposed || ticket !== generation || index >= styles.length) return;
      task = schedule(() => {
        if (disposed || ticket !== generation) return;
        task = null;
        const style = styles[index++];
        try {
          const atlas = createHeadGlyphAtlas({ ...style, characters, dpr, createCanvas });
          if (atlas) atlases.set(style, atlas);
        } catch {
          // Native head rendering remains available when an optional atlas cannot be built.
        }
        next();
      });
    };
    next();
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
        build();
      })
      .catch(() => {});
  }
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
            style.glow === previous.glow
          );
        });
      if (unchanged) {
        // Resize creates new style objects; keep their rasters and any pending build.
        const reused = styles.map((style) => atlases.get(style));
        atlases.clear();
        styles = [...nextStyles];
        styles.forEach((style, index) => {
          if (reused[index]) atlases.set(style, reused[index]);
        });
        if (task === null) build();
        return;
      }
      clear();
      styles = [...nextStyles];
      styleValues = nextStyles.map(({ font, color, glow }) => ({ font, color, glow }));
      dpr = nextDpr;
      build();
    },
    draw(target, glyph, x, y, style) {
      if (!active || disposed) return false;
      return atlases.get(style)?.draw(target, glyph, x, y) ?? false;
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
