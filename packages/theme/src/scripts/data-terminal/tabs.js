import { opensExternally, usesPdfViewer, usesLocalReader } from './opening.js';
import { createSourceWindow } from './window.js';
import { createReaderProgress } from './reader-progress.js';
import { watchSourceFrame } from './frame-loading.js';

// Header tasks index independent dialogs: focusing one never hides its neighbours.
export function createSourceTabs({
  root,
  bar,
  template,
  onActivate,
  onEmpty,
  labels,
  locale = 'en',
  signal,
  mountNative,
  loadReader = () => import('./reader.js'),
  createProgress = createReaderProgress,
  createViewer = () => template.content.firstElementChild.cloneNode(true),
}) {
  const entries = new Map();
  const loadedSources = new Set();
  const doc = root.ownerDocument || document;
  let active,
    layer = 60,
    placement = 0;
  function raise(id) {
    const entry = entries.get(id);
    if (!entry) return;
    active = id;
    for (const [key, other] of entries) {
      const selected = key === id;
      other.viewer.toggleAttribute('data-active', selected);
      other.button.setAttribute('aria-pressed', String(selected));
      other.button.tabIndex = selected ? 0 : -1;
    }
    entry.viewer.style.setProperty('z-index', String(++layer));
  }
  function open(record) {
    if (opensExternally(record)) return;
    const id = record.recordId;
    // A changed source/reader is a new load even when the curator keeps the same record ID.
    const sourceKey = JSON.stringify([
      id,
      record.sourceUrl,
      record.previewUrl,
      record.reader,
      record.scan,
    ]);
    const markLoaded = () => {
      if (!entry?.events.signal.aborted) loadedSources.add(sourceKey);
    };
    let entry = entries.get(id);
    if (!entry) {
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
        frame.title = record.title;
        if (!usesLocalReader(record))
          watchSourceFrame({
            frame,
            signal: events.signal,
            async onReady() {
              if (progress && !(await progress.ready())) return;
              if (!events.signal.aborted) {
                markLoaded();
                if (loading) loading.hidden = true;
              }
            },
            onFailure() {
              progress?.failed();
              const text = loading?.querySelector('span');
              if (text) text.textContent = labels.previewNotice;
            },
          });
        // HTML sandboxing disables native PDF viewers. This exception is limited
        // to curator-verified PDF entries; ordinary pages retain their sandbox.
        if (usesPdfViewer(record)) frame.removeAttribute('sandbox');
        if (!usesLocalReader(record)) frame.src = record.previewUrl || record.sourceUrl;
        viewer.querySelector('[data-reader-source]').href = record.sourceUrl;
        const fallback = viewer.querySelector('[data-reader-fallback]');
        if (fallback) fallback.href = record.sourceUrl;
        if (record.readingNote) {
          const note = doc.createElement('span');
          note.textContent = record.readingNote;
          viewer.querySelector('.dt-source-fallback')?.prepend(note);
        }
      }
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
      bar?.append(tab);
      root.append(viewer);
      entry = { viewer, frame, tab, button, events, native };
      if (usesLocalReader(record)) {
        void loadReader()
          .then(({ mountReader }) => {
            if (!events.signal.aborted)
              mountReader({
                frame,
                record,
                signal: events.signal,
                locale,
                progress,
                onStatus(text, failed) {
                  if (events.signal.aborted || !loading) return;
                  const label = loading.querySelector('span');
                  if (label) label.textContent = text;
                  loading.hidden = failed;
                },
                onReady() {
                  if (!events.signal.aborted) {
                    markLoaded();
                    if (loading) loading.hidden = true;
                  }
                },
              });
          })
          .catch((error) => {
            if (events.signal.aborted) return;
            progress?.failed();
            const text = loading?.querySelector('span');
            const meter = loading?.querySelector('progress');
            if (text) text.textContent = labels.reader?.failed || labels.previewNotice;
            if (meter) {
              meter.value = 0;
              meter.hidden = true;
            }
            console.warn('[DL Data reader]', error);
          });
      }
      entries.set(id, entry);
      entry.window = createSourceWindow({
        root: viewer,
        viewer,
        frame,
        fullscreenRoot: root,
        headerRoot: root,
        signal: events.signal,
        render() {},
        onClose: () => close(id),
        isActive: () => active === id,
        nativeFullscreen: false,
        initialOffset: (placement++ % 5) * 44,
      });
      viewer.addEventListener(
        'pointerdown',
        () => {
          if (active !== id) {
            raise(id);
            onActivate(id);
          }
        },
        { capture: true, signal: events.signal }
      );
    }
    if (bar) bar.hidden = false;
    raise(id);
    entry.native?.render();
    entry.window.reveal();
    entry.button.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    return entry.frame;
  }
  function close(id) {
    const entry = entries.get(id);
    if (!entry) return;
    if (entry.frame) entry.frame.src = 'about:blank';
    entry.window.dispose();
    entry.events.abort();
    entry.viewer.remove();
    entry.tab.remove();
    entries.delete(id);
    if (!entries.size) {
      placement = 0;
      layer = 60;
      active = undefined;
      if (bar) bar.hidden = true;
      onEmpty?.();
    } else if (active === id) {
      const next = [...entries.keys()].at(-1);
      raise(next);
      onActivate(next);
    }
  }
  bar?.addEventListener(
    'click',
    (event) => {
      const closing = event.target.closest('[data-close-tab]');
      if (closing) {
        close(closing.dataset.closeTab);
        return;
      }
      const task = event.target.closest('[data-source-tab]');
      if (task) onActivate(task.dataset.sourceTab);
    },
    { signal }
  );
  bar?.addEventListener(
    'keydown',
    (event) => {
      const task = event.target.closest('[data-source-tab]');
      if (!task) return;
      const ids = [...entries.keys()],
        index = ids.indexOf(task.dataset.sourceTab);
      if (event.key === 'Delete') {
        event.preventDefault();
        close(task.dataset.sourceTab);
        return;
      }
      let next;
      if (event.key === 'ArrowRight') next = ids[(index + 1) % ids.length];
      if (event.key === 'ArrowLeft') next = ids[(index - 1 + ids.length) % ids.length];
      if (event.key === 'Home') next = ids[0];
      if (event.key === 'End') next = ids.at(-1);
      if (next) {
        event.preventDefault();
        onActivate(next);
        entries.get(next)?.button.focus();
      }
    },
    { signal }
  );
  return {
    open,
    focus(id) {
      const entry = entries.get(id);
      if (!entry) return;
      raise(id);
      if (entry.viewer.hidden || entry.viewer.hasAttribute('data-source-minimized'))
        entry.window.reveal();
    },
    close,
    raise,
    command: (command, id = active) => entries.get(id)?.window.command(command),
    hideAll: () => entries.forEach((entry) => entry.window.hide(false)),
    get activeId() {
      return active;
    },
    get size() {
      return entries.size;
    },
    get activeFrame() {
      return entries.get(active)?.frame;
    },
    refresh: () => entries.forEach((entry) => entry.native?.render()),
    getWindow: (id) => entries.get(id)?.viewer,
    dispose() {
      for (const entry of entries.values()) {
        if (entry.frame) entry.frame.src = 'about:blank';
        entry.window.dispose();
        entry.events.abort();
        entry.viewer.remove();
      }
      entries.clear();
      placement = 0;
      layer = 60;
      active = undefined;
      bar?.replaceChildren();
      if (bar) bar.hidden = true;
    },
  };
}
