import { getDataLabels } from './labels.js';
import { mountReaderFrame } from './reader-frame.js';
import { paginateText } from './text-pages.js';
import { createReaderSurface } from './reader-surface.js';
const TIMEOUT_MS = 25000;
// Local iframe document: no remote HTML, native PDF plugin or Internet Archive scripts.
export function mountReader(
  { frame, record, signal, locale, onReady, progress: sharedProgress, onStatus },
  { readerStyles = '', workerUrl } = {}
) {
  const state = {
    generation: 0,
    disposed: false,
    initialLoad: true,
    stopProgress() {},
    page: record.scan?.startPage || 1,
    scale: 1,
    count: record.scan?.leaves.length || 0,
  };
  const context = {
    state,
    frame,
    record,
    signal,
    locale,
    onReady,
    sharedProgress,
    onStatus,
    readerStyles,
    workerUrl,
    t: getDataLabels(locale).reader,
  };
  signal.addEventListener(
    'abort',
    () => {
      state.disposed = true;
      stop(context);
    },
    { once: true }
  );

  mountReaderFrame(frame, {
    signal,
    async onDocument(doc) {
      if (signal.aborted) {
        return;
      }

      startDocument(doc, context);
    },
  });
}

function stop({ state, frame }) {
  clearTimeout(state.timer);
  state.stopProgress();
  state.generation++;
  state.fetchController?.abort();
  state.fetchController = undefined;
  state.renderTask?.cancel();
  state.renderTask = undefined;
  delete frame.dataset.readerReady;
  delete frame.dataset.readerScale;
  void state.task?.destroy().catch(() => {});
  state.task = undefined;
}

function startDocument(doc, context) {
  const { state, record, signal, sharedProgress } = context;
  const ui = createReaderSurface(doc, context, { signal, change, zoom, state });
  context.ui = ui;
  const { progress, retry } = ui;
  state.stopProgress = () => {
    if (!state.initialLoad || !sharedProgress) {
      progress.dispose();
    }
  };

  async function change(value) {
    if (!state.count || state.disposed) {
      return;
    }
    state.page = Math.max(1, Math.min(state.count, Math.trunc(value) || 1));
    await render(context);
  }
  function zoom(value) {
    if (!state.count || state.disposed) {
      return;
    }
    state.scale = Math.min(2.5, Math.max(0.5, value));
    void render(context);
  }

  retry.addEventListener(
    'click',
    () => {
      if (record.reader === 'scan' || state.pdf || state.textPages) {
        void render(context);
      } else {
        void load(context);
      }
    },
    { signal }
  );
  void load(context);
}

function message(
  { state, ui, sharedProgress, onStatus },
  text,
  failed = false,
  phase = 'receiving'
) {
  const { status, statusText, retry, progress, main } = ui;
  status.hidden = false;
  statusText.textContent = text;
  retry.hidden = !failed;
  if (failed) {
    progress.failed();
  } else if (phase === 'rendering') {
    progress.rendering();
  } else if (!state.initialLoad || !sharedProgress) {
    progress.reset();
  }
  onStatus?.(text, failed);
  main.setAttribute('aria-busy', String(!failed));
}

async function render(context) {
  const { state, frame, record, t, onReady, ui } = context;
  const { sheet, copy, details, progress, main, controls, status } = ui;
  if (state.disposed) {
    return;
  }
  clearTimeout(state.timer);
  state.renderTask?.cancel();
  const current = ++state.generation;
  controls();
  delete frame.dataset.readerReady;
  sheet.hidden = true;
  sheet.replaceChildren();
  copy.textContent = '';
  details.hidden = true;
  message(context, t.rendering, false, 'rendering');
  state.timer = setTimeout(() => {
    if (current === state.generation) {
      state.generation++;
      state.renderTask?.cancel();
      message(context, t.failed, true);
    }
  }, TIMEOUT_MS);
  try {
    if (record.reader === 'text') {
      renderText(context);
    } else if (record.reader === 'scan') {
      await renderScan(context);
    } else {
      await renderPdf(context, current);
    }
    if (current !== state.generation || state.disposed) {
      return;
    }
    clearTimeout(state.timer);
    const completed = await progress.ready();
    if (!completed || current !== state.generation || state.disposed) {
      return;
    }
    sheet.hidden = false;
    details.hidden = !copy.textContent;
    status.hidden = true;
    onReady?.();
    main.setAttribute('aria-busy', 'false');
    frame.dataset.readerReady = String(state.page);
    frame.dataset.readerScale = String(state.scale);
    main.scrollTop = 0;
  } catch (error) {
    reportFailure(context, current, error);
  }
}

function reportFailure(context, current, error) {
  const { state, t } = context;
  if (current === state.generation && !state.disposed) {
    clearTimeout(state.timer);
    message(context, t.failed, true);
    console.warn('[DL Data reader]', error);
  }
}

function renderText({ state, ui: { el, main, sheet } }) {
  const prose = el('article', state.textPages[state.page - 1]);
  prose.id = 'prose';
  prose.style.fontSize = `${18 * state.scale}px`;
  prose.style.width = `${Math.min(main.clientWidth - 24, 820)}px`;
  sheet.append(prose);
}

async function renderScan({ record, state, t, ui: { el, main, sheet } }) {
  const image = el('img');
  image.alt = `${record.title} — ${t.page} ${state.page}`;
  image.referrerPolicy = 'no-referrer';
  image.style.width = `${Math.round(Math.min(main.clientWidth - 24, 1000) * state.scale)}px`;
  const loaded = new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => {
      if (record.scan.fallbackImageUrl && !image.dataset.fallback) {
        image.dataset.fallback = 'true';
        image.src = record.scan.fallbackImageUrl.replace(
          '{leaf}',
          String(record.scan.leaves[state.page - 1]).padStart(4, '0')
        );
      } else {
        reject(new Error('Scan image failed to load'));
      }
    };
  });
  image.src = record.scan.imageUrl.replace(
    '{leaf}',
    String(record.scan.leaves[state.page - 1]).padStart(4, '0')
  );
  sheet.append(image);
  await loaded;
}

async function renderPdf({ record, state, t, ui: { el, main, sheet, copy } }, current) {
  const source = await state.pdf.getPage(state.page);
  if (current !== state.generation) {
    return;
  }
  const natural = source.getViewport({ scale: 1 });
  const cssWidth = Math.min(main.clientWidth - 24, 1100) * state.scale;
  const ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
  const viewport = source.getViewport({
    scale: Math.min(
      (cssWidth * ratio) / natural.width,
      Math.sqrt(12000000 / (natural.width * natural.height))
    ),
  });
  const canvas = el('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  canvas.style.width = `${cssWidth}px`;
  canvas.setAttribute('aria-label', `${record.title} — ${t.page} ${state.page}`);
  sheet.append(canvas);
  state.renderTask = source.render({ canvasContext: canvas.getContext('2d'), viewport });
  await state.renderTask.promise;
  const text = await source.getTextContent();
  if (current !== state.generation) {
    return;
  }
  copy.textContent = text.items.map((item) => item.str || '').join(' ');
}

async function load(context) {
  const {
    state,
    record,
    t,
    ui: { sheet, copy, details, controls },
  } = context;
  stop(context);
  if (state.disposed) {
    return;
  }
  state.pdf = undefined;
  state.textPages = undefined;
  state.page = record.scan?.startPage || 1;
  state.scale = 1;
  sheet.hidden = true;
  sheet.replaceChildren();
  copy.textContent = '';
  details.hidden = true;
  state.count = record.scan?.leaves.length || 0;
  controls();
  message(context, t.loading);
  state.initialLoad = false;
  if (record.reader === 'scan') {
    await render(context);
    return;
  }
  const current = state.generation;
  state.timer = setTimeout(() => {
    if (current === state.generation) {
      stop(context);
      message(context, t.failed, true);
    }
  }, TIMEOUT_MS);
  try {
    if (record.reader === 'text') {
      await loadText(context, current);
    } else {
      await loadPdf(context, current);
    }
  } catch (error) {
    reportFailure(context, current, error);
  }
}

async function loadText(context, current) {
  const { state, record } = context;
  state.fetchController = new AbortController();
  const response = await fetch(record.previewUrl || record.sourceUrl, {
    signal: state.fetchController.signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  });
  if (!response.ok) {
    throw new Error(`Text source returned ${response.status}`);
  }
  const text = await response.text();
  if (current !== state.generation || state.disposed) {
    return;
  }
  if (!text.trim() || text.length > 20000000) {
    throw new Error('Invalid text source');
  }
  state.textPages = paginateText(text);
  state.count = state.textPages.length;
  await render(context);
}

async function loadPdf(context, current) {
  const {
    state,
    workerUrl,
    record,
    t,
    ui: { progress, statusText },
  } = context;
  const lib = await import('pdfjs-dist/build/pdf.mjs');
  if (current !== state.generation || state.disposed) {
    return;
  }
  lib.GlobalWorkerOptions.workerSrc = workerUrl;
  state.task = lib.getDocument({
    url: record.previewUrl || record.sourceUrl,
    isEvalSupported: false,
    enableXfa: false,
    useSystemFonts: true,
  });
  state.task.onProgress = ({ loaded, total }) => {
    if (current !== state.generation || state.disposed) {
      return;
    }
    const phase = progress.receive(loaded, total);
    if (phase) {
      statusText.textContent = phase === 'processing' ? t.processing : t.receiving;
    }
  };
  const loadedPdf = await state.task.promise;
  if (current !== state.generation || state.disposed) {
    return;
  }
  state.pdf = loadedPdf;
  state.count = state.pdf.numPages;
  await render(context);
}
