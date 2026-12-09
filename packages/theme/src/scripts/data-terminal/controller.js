import { initialState, visibleRecords } from './model.js';
import { getDataLabels } from './labels.js';
import { createDataTerminalSession } from './session.js';
import { createSourceTabs } from './tabs.js';
import { opensExternally, sourceUrl, launchSource } from './opening.js';
import { createNativeExplorer } from './explorer.js';
import { mountFunctionKeys } from './function-keys.js';
import { createTerminal } from '../terminal/controller.js';
let disposeTerminal;

export function initDataTerminal() {
  disposeTerminal?.();
  const root = document.querySelector('[data-terminal]');
  const payload = document.getElementById('dl-data-payload');
  if (!root || !payload) return;
  const { records, locale, base, initialId, terminalLabels } = JSON.parse(payload.textContent);
  const labels = getDataLabels(locale);
  const events = new AbortController();
  const $ = (selector) => root.querySelector(selector);
  const announcement = $('[data-announcement]');
  let terminal;
  let session;
  let sourceTabs;
  const docked = new Map();
  let opening = false;
  const readState = () => {
    const url = new URL(location.href);
    const id = decodeURIComponent(url.pathname.slice(base.length).replace(/\/$/, ''));
    const next = initialState(records, id || initialId);
    if (!id) next.category = '';
    if (url.searchParams.get('cwd') === '/') {
      next.cwd = '/';
      next.category = '';
    }
    const query = url.searchParams.get('q');
    if (query) return { ...next, mode: 'search', query };
    const directory = url.searchParams.get('dir');
    if (directory === '' || records.some((r) => r.category === directory))
      next.category = directory;
    if (next.cwd === '/') next.category = '';
    if (next.cwd !== '/') next.cwd = `/archives${next.category ? `/${next.category}` : ''}`;
    return next;
  };
  let state = readState();
  function renderFooter() {
    const reading = root.hasAttribute('data-terminal-reading');
    const path = $('[data-footer-path]');
    if (path)
      path.textContent = reading
        ? ':q / Esc'
        : state.cwd || `/archives${state.category ? `/${state.category}` : ''}`;
    root.querySelectorAll('[data-console-action]').forEach((button) => {
      button.disabled = reading;
    });
  }
  function render() {
    const record = records.find((r) => r.recordId === state.currentId);
    if (record && opening) {
      opening = false;
      sourceTabs.open(record);
      document.title = `${record.title} | DL Data`;
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute(
          'content',
          record.translations?.[locale]?.summary || record.summary || record.title
        );
    }
    sourceTabs?.refresh();
    docked.forEach((view) => view.render());
    renderFooter();
    const browsing = state.mode === 'browse';
    $('[data-tree]').hidden = !browsing;
    $('[data-results-section]').hidden = browsing;
    if (!browsing) {
      const matches = visibleRecords(records, state);
      $('[data-results-title]').textContent =
        `${matches.length} ${labels.results} / ${state.query}`;
      $('[data-results]').replaceChildren(
        ...matches.map((r) => {
          const a = document.createElement('a');
          a.href = opensExternally(r) ? sourceUrl(r) : `${base}${r.recordId}/`;
          if (opensExternally(r)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.setAttribute('aria-label', `${r.title} · ${labels.openExternal}`);
          }
          a.dataset.open = r.recordId;
          a.textContent = r.title + (opensExternally(r) ? ' ↗' : '');
          const li = document.createElement('li');
          li.append(a);
          return li;
        })
      );
      $('[data-no-results]').hidden = !!matches.length;
    }
    root.querySelectorAll('[data-category]').forEach((details) => {
      details.open = details.dataset.category === state.category;
    });
    root.querySelectorAll('[data-open]').forEach((a) => {
      if (a.dataset.open === state.currentId) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  function updateHead() {
    const path = location.pathname;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.href = new URL(path, canonical.href).href;
      document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical.href);
    }
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
      const href = new URL(link.href);
      const index = href.pathname.indexOf('/data/');
      if (index >= 0) {
        href.pathname = href.pathname.slice(0, index) + path.slice(path.indexOf('/data/'));
        link.href = href.href;
      }
    });
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  }
  function applyState(next) {
    if (events.signal.aborted) return;
    const previous = state;
    state = next;
    if (JSON.stringify(previous) !== JSON.stringify(state)) {
      const url = new URL(location.href);
      if (state.currentId !== previous.currentId) url.pathname = `${base}${state.currentId}/`;
      url.search = '';
      url.hash = '';
      if (state.mode === 'search') url.searchParams.set('q', state.query);
      else url.searchParams.set('dir', state.category);
      if (state.cwd === '/') url.searchParams.set('cwd', '/');
      window.history.pushState(null, '', url);
    }
    render();
    updateHead();
    if (session) terminal?.setPrompt(session.prompt);
    announcement.textContent = records.find((r) => r.recordId === state.currentId)?.title || '';
  }
  const sourceWindow = {
    reveal(record) {
      opening = false;
      if (!record) {
        opening = true;
        return;
      }
      launchSource(record, {
        embed: () => {
          opening = true;
        },
      });
    },
    hide() {
      opening = false;
      sourceTabs.hideAll();
    },
    async command(command) {
      if (sourceTabs.activeId?.startsWith('tool-') && command !== 'open')
        return sourceTabs.command(command);
      if (['open', 'restore', 'maximize'].includes(command)) {
        const record = records.find((r) => r.recordId === state.currentId);
        if (record && opensExternally(record)) {
          this.reveal(record);
          return { lines: [sourceUrl(record)] };
        }
        opening = true;
        render();
      }
      return (await sourceTabs.command(command)) || { lines: [] };
    },
  };
  const explorer = createNativeExplorer({
    signal: events.signal,
    records,
    locale,
    labels,
    base,
    getState: () => state,
    execute: (command) => session.execute(command),
    openWindow: (kind) => {
      const view = docked.get(kind);
      if (view) {
        view.render();
        $(`[data-docked-${kind}]`)?.focus({ preventScroll: true });
      } else
        sourceTabs.open({
          recordId: `tool-${kind}`,
          native: kind,
          title: kind === 'files' ? labels.fileBrowser : labels.relationMap,
        });
    },
  });
  for (const kind of ['files', 'graph']) {
    const host = $(`[data-docked-${kind}]`);
    if (host) docked.set(kind, explorer.mount(kind, host));
  }
  sourceTabs = createSourceTabs({
    mountNative: explorer.mount,
    bar: $('[data-source-tabs]'),
    root,
    template: $('[data-source-window-template]'),
    labels,
    signal: events.signal,
    onActivate: (id) => {
      // Activation must never enqueue another open: closing during a pointer gesture
      // could otherwise recreate the window when an async directory sync completes.
      sourceTabs.focus(id);
      const record = records.find((r) => r.recordId === id);
      if (record) {
        applyState({ ...state, currentId: id });
      }
    },
    onEmpty: () => {
      document.title = 'DL Data';
    },
  });
  session = createDataTerminalSession({
    records,
    labels: { ...labels, ...terminalLabels },
    getState: () => state,
    onState: applyState,
    windowCommands: sourceWindow,
    tools: explorer,
  });
  const on = (target, name, handler) =>
    target?.addEventListener(name, handler, { signal: events.signal });
  const commandSection = $('.dt-command');
  commandSection.hidden = false;
  // Reuse the same native terminal input/renderer as About, with a separate command model.
  terminal = createTerminal({
    root: $('[data-command-surface]'),
    inputElement: $('[data-command-input]'),
    outputElement: $('[data-command-output]'),
    prompt: session.prompt,
    padding: { x: 22, y: 48 },
    colors: {
      text: '#c1d8cb',
      command: '#87efbe',
      cursor: '#a3ffd1',
      background: 'transparent',
      listing: '#92d9b4',
    },
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    acceptsWheel: (event) => commandSection.contains(event.target),
    labels: terminalLabels,
    onCommand: (input) => session.execute(input),
    onComplete: (input) => session.complete(input),
    onModeChange: (mode) => {
      root.toggleAttribute('data-terminal-reading', mode === 'reader');
      if (mode === 'reader') sourceWindow.hide();
      renderFooter();
    },
    signal: events.signal,
  });
  mountFunctionKeys({ root, terminal, signal: events.signal });
  on(commandSection, 'click', () => terminal.setFocused(true));
  on(root, 'click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const action = event.target.closest('[data-source-action]');
    if (action) {
      const viewer = action.closest('[data-source-window]');
      void sourceTabs.command(action.dataset.sourceAction, viewer?.dataset.sourceWindow);
      return;
    }
    const link = event.target.closest('[data-open]');
    if (link) {
      const record = records.find((r) => r.recordId === link.dataset.open);
      if (opensExternally(record)) return; // Preserve native new-tab navigation and modifier keys.
      event.preventDefault();
      void session.execute(`open ${link.dataset.open}`);
    }
    if (event.target.closest('[data-reset]')) void session.execute('browse');
  });
  on($('[data-tree]'), 'click', (event) => {
    const summary = event.target.closest('summary');
    if (!summary) return;
    event.preventDefault();
    const category = summary.parentElement.dataset.category;
    void session.execute(`cd /archives${state.category === category ? '' : `/${category}`}`);
  });
  on(window, 'popstate', async () => {
    state = readState();
    await session.sync(state);
    if (events.signal.aborted) return;
    terminal.setPrompt(session.prompt);
    opening = false;
    if (!location.pathname.slice(base.length).replace(/\/$/, '')) sourceWindow.hide();
    render();
    updateHead();
    announcement.textContent = records.find((r) => r.recordId === state.currentId)?.title || '';
  });
  render();
  // Show a real directory listing, without a simulated connection or startup delay.
  void terminal.run('ls -l');
  const dispose = () => {
    events.abort();
    terminal.dispose();
    sourceTabs.dispose();
    if (disposeTerminal === dispose) disposeTerminal = undefined;
  };
  disposeTerminal = dispose;
  on(window, 'pagehide', dispose);
  on(document, 'astro:before-swap', dispose);
}
