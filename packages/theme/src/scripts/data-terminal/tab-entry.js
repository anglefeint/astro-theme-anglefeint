import { usesPdfViewer, usesLocalReader } from './opening.js';
import { createReaderProgress } from './reader-progress.js';
import { watchSourceFrame } from './frame-loading.js';

export function entryFactory({
  root,
  bar,
  template,

  labels,
  locale = 'en',
  signal,
  mountNative,
  loadReader = () => import('./reader.js'),
  createProgress = createReaderProgress,
  createViewer = () => template.content.firstElementChild.cloneNode(true),
}) {
  const loadedSources = new Set();
  const doc = root.ownerDocument || document;

  const options = {
    root,
    bar,
    doc,
    labels,
    locale,
    signal,
    mountNative,
    loadReader,
    createProgress,
    createViewer,
    loadedSources,
  };

  return function buildEntry(record) {
    return createEntry(record, options);
  };
}

function createEntry(record, options) {
  const { doc, labels, createViewer, signal, loadedSources, mountNative, bar, root } = options;
  const id = record.recordId;
  // A changed source/reader is a new load even when the curator keeps the same record ID.
  const sourceKey = JSON.stringify([
    id,
    record.sourceUrl,
    record.previewUrl,
    record.reader,
    record.scan,
  ]);

  const viewer = createViewer();
  viewer.id = `dt-source-window-${id}`;
  viewer.dataset.sourceWindow = id;
  const title = viewer.querySelector('[data-record-title]');
  title.id = `dt-source-title-${id}`;
  title.textContent = record.title;
  viewer.setAttribute('aria-labelledby', title.id);
  let frame = viewer.querySelector('[data-source-frame]');
  const loading = viewer.querySelector('[data-source-loading]');
  const events = new AbortController();
  signal.addEventListener('abort', () => events.abort(), { once: true, signal: events.signal });

  function markLoaded() {
    if (!events.signal.aborted) {
      loadedSources.add(sourceKey);
    }
  }
  const progress = createMeter(record, loading, events, { ...options, sourceKey });
  const source = { events, loading, progress, markLoaded, labels };
  let native;
  if (record.native) {
    viewer.dataset.nativeWindow = record.native;
    const host = viewer.querySelector('[data-source-frames]');
    frame.remove();
    viewer.querySelector('[data-source-loading]')?.remove();
    frame = undefined;
    viewer.querySelector('[data-reader-source]').remove();
    viewer.querySelector('.dt-source-fallback')?.remove();
    native = mountNative(record.native, host);
  } else {
    configureFrame(record, viewer, frame, { doc, ...source });
  }
  const { tab, button } = createTab(record, viewer, { doc, labels });
  bar?.append(tab);
  root.append(viewer);

  if (usesLocalReader(record)) {
    startReader(record, frame, source, options);
  }
  return { viewer, frame, tab, button, events, native };
}

function createMeter(record, loading, events, { doc, createProgress, loadedSources, sourceKey }) {
  let progress;
  const meter = loading?.querySelector('progress');
  if (!record.native && meter) {
    const detail = doc.createElement('div');
    loading.append(detail);
    progress = createProgress({
      meter,
      detail,
      activity: { hidden: false },
      minimumDuration: loadedSources.has(sourceKey) ? 500 : 1000,
    });
    progress.reset();
    events.signal.addEventListener('abort', () => progress.dispose(), { once: true });
  }

  return progress;
}

function configureFrame(
  record,
  viewer,
  frame,
  { doc, events, progress, markLoaded, loading, labels }
) {
  frame.title = record.title;
  if (!usesLocalReader(record)) {
    watchSourceFrame({
      frame,
      signal: events.signal,
      async onReady() {
        if (progress && !(await progress.ready())) {
          return;
        }
        if (!events.signal.aborted) {
          markLoaded();
          if (loading) {
            loading.hidden = true;
          }
        }
      },
      onFailure() {
        progress?.failed();
        const text = loading?.querySelector('span');
        if (text) {
          text.textContent = labels.previewNotice;
        }
      },
    });
  }
  // HTML sandboxing disables native PDF viewers. This exception is limited
  // to curator-verified PDF entries; ordinary pages retain their sandbox.
  if (usesPdfViewer(record)) {
    frame.removeAttribute('sandbox');
  }
  if (!usesLocalReader(record)) {
    frame.src = record.previewUrl || record.sourceUrl;
  }
  viewer.querySelector('[data-reader-source]').href = record.sourceUrl;
  const fallback = viewer.querySelector('[data-reader-fallback]');
  if (fallback) {
    fallback.href = record.sourceUrl;
  }
  if (record.readingNote) {
    const note = doc.createElement('span');
    note.textContent = record.readingNote;
    viewer.querySelector('.dt-source-fallback')?.prepend(note);
  }
}

function createTab(record, viewer, { doc, labels }) {
  const id = record.recordId;
  const tab = doc.createElement('div');
  tab.className = 'dt-source-tab';
  const button = doc.createElement('button');
  button.type = 'button';
  button.dataset.sourceTab = id;
  button.setAttribute('aria-controls', viewer.id);
  button.setAttribute('aria-haspopup', 'dialog');
  button.textContent = record.title;
  button.title = record.title;
  const closeButton = doc.createElement('button');
  closeButton.type = 'button';
  closeButton.dataset.closeTab = id;
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', `${labels.closeTab}: ${record.title}`);
  tab.append(button, closeButton);

  return { tab, button };
}

function startReader(
  record,
  frame,
  { events, loading, progress, markLoaded, labels },
  { locale, loadReader }
) {
  void loadReader()
    .then(({ mountReader }) => {
      if (!events.signal.aborted) {
        mountReader({
          frame,
          record,
          signal: events.signal,
          locale,
          progress,
          onStatus(text, failed) {
            if (events.signal.aborted || !loading) {
              return;
            }
            const label = loading.querySelector('span');
            if (label) {
              label.textContent = text;
            }
            loading.hidden = failed;
          },
          onReady() {
            if (!events.signal.aborted) {
              markLoaded();
              if (loading) {
                loading.hidden = true;
              }
            }
          },
        });
      }
    })
    .catch((error) => {
      if (events.signal.aborted) {
        return;
      }
      progress?.failed();
      const text = loading?.querySelector('span');
      const meter = loading?.querySelector('progress');
      if (text) {
        text.textContent = labels.reader?.failed || labels.previewNotice;
      }
      if (meter) {
        meter.value = 0;
        meter.hidden = true;
      }
      console.warn('[DL Data reader]', error);
    });
}
