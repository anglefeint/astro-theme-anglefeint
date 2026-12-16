import { opensExternally } from './opening.js';
import { entryFactory } from './tab-entry.js';
import { createSourceWindow } from './window.js';

// Header tasks index independent dialogs: focusing one never hides its neighbours.

export function createSourceTabs(options) {
  const { root, bar, onActivate, onEmpty, signal } = options;
  const buildEntry = entryFactory(options);
  const entries = new Map();

  let active,
    layer = 60,
    placement = 0;

  function reset() {
    placement = 0;
    layer = 60;
    active = undefined;
    if (bar) {
      bar.hidden = true;
    }
  }
  function open(record) {
    if (opensExternally(record)) {
      return;
    }
    const id = record.recordId;
    let entry = entries.get(id);
    if (!entry) {
      entry = buildEntry(record);
      entries.set(id, entry);

      attachWindow(
        entry,
        id,
        { root, initialOffset: (placement++ % 5) * 44 },
        { close, raise, onActivate, getActive: () => active }
      );
    }
    if (bar) {
      bar.hidden = false;
    }
    raise(id);
    entry.native?.render();
    entry.window.reveal();
    entry.button.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    return entry.frame;
  }

  function raise(id) {
    const entry = entries.get(id);
    if (!entry) {
      return;
    }
    active = id;
    for (const [key, other] of entries) {
      const selected = key === id;
      other.viewer.toggleAttribute('data-active', selected);
      other.button.setAttribute('aria-pressed', String(selected));
      other.button.tabIndex = selected ? 0 : -1;
    }
    entry.viewer.style.setProperty('z-index', String(++layer));
  }

  function close(id) {
    const entry = entries.get(id);
    if (!entry) {
      return;
    }

    disposeEntry(entry);
    entry.tab.remove();
    entries.delete(id);
    if (!entries.size) {
      reset();
      onEmpty?.();
    } else if (active === id) {
      const next = [...entries.keys()].at(-1);
      raise(next);
      onActivate(next);
    }
  }

  bindBar(bar, { entries, close, onActivate, signal });
  return tabsApi(entries, { open, raise, close, bar, reset, getActive: () => active });
}

function attachWindow(entry, id, { root, initialOffset }, { close, raise, onActivate, getActive }) {
  const { viewer, frame, events } = entry;
  entry.window = createSourceWindow({
    root: viewer,
    viewer,
    frame,
    fullscreenRoot: root,
    headerRoot: root,
    signal: events.signal,
    render() {},
    onClose: () => close(id),
    isActive: () => getActive() === id,
    nativeFullscreen: false,
    initialOffset,
  });
  viewer.addEventListener(
    'pointerdown',
    () => {
      if (getActive() !== id) {
        raise(id);
        onActivate(id);
      }
    },
    { capture: true, signal: events.signal }
  );
}

function tabsApi(entries, { open, raise, close, bar, reset, getActive }) {
  return {
    open,
    focus(id) {
      const entry = entries.get(id);
      if (!entry) {
        return;
      }
      raise(id);
      if (entry.viewer.hidden || entry.viewer.hasAttribute('data-source-minimized')) {
        entry.window.reveal();
      }
    },
    close,
    raise,
    command: (command, id = getActive()) => entries.get(id)?.window.command(command),
    hideAll: () => entries.forEach((entry) => entry.window.hide(false)),
    get activeId() {
      return getActive();
    },
    get size() {
      return entries.size;
    },
    get activeFrame() {
      return entries.get(getActive())?.frame;
    },
    refresh: () => entries.forEach((entry) => entry.native?.render()),
    getWindow: (id) => entries.get(id)?.viewer,
    dispose() {
      for (const entry of entries.values()) {
        disposeEntry(entry);
      }
      entries.clear();

      reset();
      bar?.replaceChildren();
    },
  };
}

function disposeEntry(entry) {
  if (entry.frame) {
    entry.frame.src = 'about:blank';
  }
  entry.window.dispose();
  entry.events.abort();
  entry.viewer.remove();
}

function bindBar(bar, { entries, close, onActivate, signal }) {
  bar?.addEventListener(
    'click',
    (event) => {
      const closing = event.target.closest('[data-close-tab]');
      if (closing) {
        close(closing.dataset.closeTab);
        return;
      }
      const task = event.target.closest('[data-source-tab]');
      if (task) {
        onActivate(task.dataset.sourceTab);
      }
    },
    { signal }
  );
  bar?.addEventListener(
    'keydown',
    (event) => {
      const task = event.target.closest('[data-source-tab]');
      if (!task) {
        return;
      }
      const ids = [...entries.keys()],
        index = ids.indexOf(task.dataset.sourceTab);
      if (event.key === 'Delete') {
        event.preventDefault();
        close(task.dataset.sourceTab);
        return;
      }
      let next;
      if (event.key === 'ArrowRight') {
        next = ids[(index + 1) % ids.length];
      }
      if (event.key === 'ArrowLeft') {
        next = ids[(index - 1 + ids.length) % ids.length];
      }
      if (event.key === 'Home') {
        next = ids[0];
      }
      if (event.key === 'End') {
        next = ids.at(-1);
      }
      if (next) {
        event.preventDefault();
        onActivate(next);
        entries.get(next)?.button.focus();
      }
    },
    { signal }
  );
}
