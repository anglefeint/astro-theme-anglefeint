import { searchFiles } from '../../search/client.js';
import { createSiteSearch } from './site-search.js';
import { createNavigation, resolveRoute } from './navigation/index.js';
import { visibleRecords, inDirectory, primaryCategory } from './model.js';
import { getDataLabels } from './labels.js';
import { decorateRecords, recordsForNode } from './atlas/knowledge.js';
import { readPreferences, writePreferences } from './personal/preferences.js';
import { createPersonalWorkspace } from './personal/workspace.js';
import { createDataTerminalSession, directoryPath } from './session.js';
import { createSourceTabs } from './tabs.js';
import { opensExternally, sourceUrl, launchSource } from './opening.js';
import { createNativeExplorer } from './explorer.js';
import { createExternalConfirmation } from './confirm.js';
import { mountPanes } from './panes.js';
import { mountFunctionKeys } from './function-keys.js';
import { createTerminal } from '../terminal/controller.js';
let disposeTerminal;

export function initDataTerminal({ searchIndex } = {}) {
  disposeTerminal?.();
  const root = document.querySelector('[data-terminal]');
  const payload = document.getElementById('dl-data-payload');
  if (!root || !payload) return;
  const {
    records: publicRecords,
    topics: publicTopics = [],
    knowledge: publicKnowledge = { entities: [], relations: [] },
    locale,
    base,
    initialId,
    defaultCategory,
    terminalLabels,
  } = JSON.parse(payload.textContent);
  const publicData = structuredClone({
    records: publicRecords,
    topics: publicTopics,
    entities: publicKnowledge.entities,
    relations: publicKnowledge.relations,
  });
  const records = [...publicRecords],
    topics = [...publicTopics];
  const knowledge = {
    entities: [...publicKnowledge.entities],
    relations: [...publicKnowledge.relations],
  };
  let personal;
  const preferences = readPreferences();
  const labels = getDataLabels(locale);
  const events = new AbortController();
  const $ = (selector) => root.querySelector(selector);
  const announcement = $('[data-announcement]');
  let terminal;
  let session;
  let sourceTabs;
  const docked = new Map();
  const navigation = createNavigation({ base, signal: events.signal, restore: restoreRoute });
  const searchRoot = document.querySelector('[data-search]');
  const siteSearch = searchRoot ? createSiteSearch(records, searchIndex) : undefined;
  const searchLabels = searchRoot && JSON.parse(searchRoot.dataset.labels);
  const searchError = searchLabels?.error;
  const findFile = (id) =>
    state.searchResults?.find((r) => r.recordId === id) ?? records.find((r) => r.recordId === id);
  const model = { siteSearch, records, topics, knowledge, initialId, defaultCategory };
  const initialRoute = navigation.read();
  let state = resolveRoute(initialRoute, model);
  const panes = mountPanes(root, events.signal, initialRoute.pane, switchPane);
  let opening = false;
  let revealedTreeSelection;
  let searchResultsKey;
  let beforeSearch = window.history.state?.dlBeforeSearch;

  function switchPane(pane) {
    if (pane === 'directory' && state.mode === 'search') return exitSearch(pane);
    if (pane === root.dataset.pane) return;
    applyState(state, { pane });
  }
  function renderFooter() {
    const reading = root.hasAttribute('data-terminal-reading');
    root.querySelectorAll('[data-console-action]').forEach((button) => {
      button.disabled = reading;
    });
  }
  function render() {
    const record = records.find((r) => r.recordId === state.currentId);
    if (record && opening) {
      opening = false;
      sourceTabs.open(record);
    }
    document.title = record && location.pathname !== base ? `${record.title} | DL Data` : 'DL Data';
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        'content',
        record?.translations?.[locale]?.summary ||
          record?.summary ||
          record?.title ||
          labels.description
      );
    sourceTabs?.refresh();
    docked.forEach((view) => view.render());
    renderFooter();
    root.querySelectorAll('[data-personal-category]').forEach((button) => {
      if (button.dataset.personalCategory === state.category)
        button.setAttribute('aria-current', 'location');
      else button.removeAttribute('aria-current');
    });
    const browsing = state.mode === 'browse';
    const back = $('[data-reset]');
    if (back) back.hidden = browsing;
    $('[data-tree]').hidden = !browsing;
    $('[data-results-section]').hidden = browsing;
    if (!browsing) {
      const matches = visibleRecords(records, state);
      $('[data-results-title]').textContent =
        `${matches.length} ${labels.results} / ${state.query}`;
      const resultsKey = JSON.stringify(
        matches.map((r) => [r.recordId, r.title, sourceUrl(r), opensExternally(r)])
      );
      if (searchResultsKey !== resultsKey) {
        searchResultsKey = resultsKey;
        $('[data-results]').replaceChildren(
          ...matches.map((r) => {
            const a = document.createElement('a');
            a.href = r.siteUrl || (opensExternally(r) ? sourceUrl(r) : `${base}${r.recordId}/`);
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
      }
      $('[data-no-results]').hidden = !!matches.length;
    }
    // Reveal the selected work's ancestors only when navigation changes selection.
    // Rendering unrelated state must not reset folders opened by the user.
    const treeSelection = `${state.category}/${state.currentId}`;
    if (treeSelection !== revealedTreeSelection) {
      root.querySelectorAll('[data-menu-folder]').forEach((details) => {
        if (JSON.parse(details.dataset.menuRecords).includes(state.currentId)) details.open = true;
      });
      revealedTreeSelection = treeSelection;
    }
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
      const index = href.pathname.indexOf('/dldata/');
      if (index >= 0) {
        href.pathname = href.pathname.slice(0, index) + path.slice(path.indexOf('/dldata/'));
        link.href = href.href;
      }
    });
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  }
  function applyState(next, { preserveSection = false, pane = root.dataset.pane || 'files' } = {}) {
    if (events.signal.aborted) return;
    const previous = state;
    // Revisit the query if the user changes panes while a shared link is loading.
    const loading = next.query && siteSearch && !siteSearch.results(next.query);
    if (next.mode === 'search' && previous.mode !== 'search') {
      beforeSearch = previous;
      next = { ...next, atlasView: '' };
    }
    if (next.mode !== 'search') beforeSearch = undefined;
    if (next.category !== previous.category)
      next = {
        ...next,
        ...(!preserveSection ? { nodeId: '', recordFilter: undefined } : {}),
        atlasView: preserveSection ? next.atlasView : '',
      };
    const matches = visibleRecords(records, next);
    const searching =
      next.mode === 'search' && (previous.query !== next.query || previous.mode !== next.mode);
    if (searching) pane = 'files';
    const selected = matches.some((record) => record.recordId === next.currentId)
      ? next
      : { ...next, currentId: matches[0]?.recordId || '' };
    if (
      JSON.stringify(previous) !== JSON.stringify(selected) ||
      (panes.mobile && pane !== root.dataset.pane)
    ) {
      const route = navigation.push(selected, pane, beforeSearch);
      state = resolveRoute(route, model);
      panes.sync(route.pane);
      if (!panes.mobile && searching && root.dataset.pane) panes.select('files');
    }
    render();
    updateHead();
    if (loading) void hydrateSearch(navigation.read());
    if (session) terminal?.setPrompt(session.prompt);
    announcement.textContent = findFile(state.currentId)?.title || '';
  }
  const externalConfirmation = createExternalConfirmation({ root, labels, signal: events.signal });
  const sourceWindow = {
    reveal(record) {
      opening = false;
      if (!record) {
        opening = true;
        return;
      }
      launchSource(record, {
        external: (url) => externalConfirmation.request(url),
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
  function selectRecord(id, pane = root.dataset.pane || 'files') {
    if (!id || id === state.nodeId) {
      applyState({ ...state, nodeId: '', recordFilter: undefined });
      return;
    }
    const record = findFile(id);
    if (!record) {
      if (knowledge.entities.some((entity) => entity.id === id))
        applyState({
          ...state,
          nodeId: id,
          recordFilter: recordsForNode(records, knowledge, id),
        });
      return;
    }
    const matches = visibleRecords(records, state);
    if (matches.includes(record)) applyState({ ...state, currentId: id }, { pane });
    else if (inDirectory(record, state.category))
      applyState({ ...state, currentId: id, nodeId: '', recordFilter: undefined }, { pane });
    else {
      applyState(
        {
          ...state,
          currentId: id,
          mode: 'browse',
          query: '',
          nodeId: '',
          recordFilter: undefined,
          category: primaryCategory(record),
          cwd: directoryPath(primaryCategory(record)),
        },
        { pane }
      );
      void session?.sync(state).then(() => terminal?.setPrompt(session.prompt));
    }
    root.querySelectorAll('[data-file-id]').forEach((row) => {
      if (row.dataset.fileId === id) row.scrollIntoView?.({ block: 'nearest' });
    });
  }
  const explorer = createNativeExplorer({
    isMobile: () => panes.mobile,
    signal: events.signal,
    records,
    topics,
    knowledge,
    onSelect: selectRecord,
    onView: (atlasView) => {
      applyState({ ...state, atlasView });
    },
    locale,
    labels,
    base,
    getState: () => state,
    execute: (command) => session.execute(command),
    openWindow: (kind) => {
      const view = docked.get(kind);
      if (view) {
        panes.select(kind);
        view.render();
        $(`[data-docked-${kind}]`)?.focus({ preventScroll: true });
        $(`[data-docked-${kind}]`)?.scrollIntoView?.({ block: 'nearest' });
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
    locale,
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
  const makeSession = () =>
    createDataTerminalSession({
      siteSearch,
      searchError,
      records,
      topics,
      personal,
      labels: { ...labels, ...terminalLabels },
      getState: () => state,
      onState: applyState,
      windowCommands: sourceWindow,
      tools: explorer,
    });
  session = makeSession();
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
      text: 'var(--dt-text)',
      command: 'var(--dt-green)',
      cursor: 'var(--dt-green)',
      message: 'var(--dt-muted)',
      background: 'transparent',
      listing: 'var(--dt-text)',
    },
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    acceptsWheel: (event) => commandSection.contains(event.target),
    labels: terminalLabels,
    onCommand: (input) => session.execute(input),
    onComplete: (input) => {
      const complete = (files) => {
        const result = session.completion(input, files);
        if (result.candidates.length > 1)
          terminal.write(
            result.candidates.slice(0, 20).join('  ') + (result.candidates.length > 20 ? ' …' : '')
          );
        return result.input;
      };
      return siteSearch && /^search\s/i.test(input)
        ? searchFiles().then(complete, () => complete())
        : complete();
    },
    onModeChange: (mode) => {
      root.toggleAttribute('data-terminal-reading', mode === 'reader');
      if (mode === 'reader') sourceWindow.hide();
      renderFooter();
    },
    signal: events.signal,
  });
  mountFunctionKeys({
    root,
    terminal,
    searchEnabled: Boolean(siteSearch),
    signal: events.signal,
    switchPane: panes.invoke,
  });
  if (siteSearch) on($('[data-touch-search]'), 'click', () => terminal.setInput('search '));
  on($('.dt-skip'), 'click', (event) => {
    event.preventDefault();
    if (panes.mobile) switchPane('terminal');
    terminal.setFocused(true);
  });
  const toggle = $('[data-console-toggle]');
  function expandConsole(expanded) {
    root.toggleAttribute('data-console-expanded', expanded);
    preferences.expanded = expanded;
    writePreferences(preferences);
    toggle?.setAttribute('aria-expanded', String(expanded));
    if (toggle) toggle.textContent = expanded ? labels.collapseTerminal : labels.expandTerminal;
    if (expanded) commandSection.scrollIntoView?.({ block: 'nearest' });
  }
  expandConsole(preferences.expanded);
  on(commandSection, 'focusin', () => expandConsole(true));
  on(commandSection, 'focusout', (event) => {
    if (!commandSection.contains(event.relatedTarget)) expandConsole(false);
  });
  on(commandSection, 'click', (event) => {
    if (event.target.closest('[data-console-toggle]')) return;
    expandConsole(true);
    terminal.setFocused(true);
  });
  on(toggle, 'click', () => {
    const expanded = !root.hasAttribute('data-console-expanded');
    expandConsole(expanded);
    if (expanded) terminal.setFocused(true);
    else terminal.setFocused(false);
  });
  on(root, 'pointerdown', (event) => {
    if (!commandSection.contains(event.target)) expandConsole(false);
  });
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
      event.preventDefault();
      if (link.closest('[data-file-actions]')) {
        void session.execute(`open ${link.dataset.open}`);
        return;
      }
      selectRecord(link.dataset.open, 'files');
    }
    if (event.target.closest('[data-restore-pane]')) panes.reset();
    if (event.target.closest('[data-reset]')) exitSearch();
  });
  function exitSearch(pane = 'files') {
    if (state.mode !== 'search') return;
    const target = beforeSearch ?? { ...state, mode: 'browse', query: '', atlasView: '' };
    if (!panes.mobile) panes.reset();
    applyState(target, { preserveSection: true, pane });
    void session.sync(state).then(() => terminal.setPrompt(session.prompt));
    if (pane === 'directory') return;
    $('[data-docked-files]')?.focus({ preventScroll: true });
    $('[data-file-id][aria-pressed="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }
  on(document, 'keydown', (event) => {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      root.hasAttribute('data-terminal-reading') ||
      document.querySelector('dialog[open]:not([data-source-minimized])') ||
      event.isComposing ||
      (event.target.closest?.('input,textarea,select') &&
        (event.target !== $('[data-command-input]') || event.target.value))
    )
      return;
    if (state.mode === 'search') exitSearch();
    else if (root.dataset.pane) panes.reset();
  });
  on(root, 'dblclick', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = event.target.closest('[data-open]');
    if (!link || link.closest('[data-file-actions]')) return;
    event.preventDefault();
    void session.execute(`open ${link.dataset.open}`);
  });
  on(root, 'keydown', (event) => {
    if (event.key !== 'Enter') return;
    const link = event.target.closest('[data-open]');
    if (!link || link.closest('[data-file-actions]')) return;
    event.preventDefault();
    void session.execute(`open ${link.dataset.open}`);
  });
  on($('[data-tree]'), 'click', (event) => {
    const summary = event.target.closest('summary');
    if (!summary) return;
    const section = summary.parentElement.dataset.topicSection;
    if (section) {
      event.preventDefault();
      const category =
        summary.parentElement.closest('[data-category]')?.dataset.category || state.category;
      const closing = state.category === category && state.nodeId === section;
      applyState(
        {
          ...state,
          category,
          cwd: directoryPath(category),
          nodeId: closing ? '' : section,
          recordFilter: closing ? undefined : recordsForNode(records, knowledge, section),
        },
        { preserveSection: true }
      );
      summary.parentElement.open = !closing;
      return;
    }
    const category = summary.parentElement.dataset.category;
    if (category === undefined) return;
    event.preventDefault();
    // Expanding a topic is a tree-only action; selecting a file owns record navigation.
    summary.parentElement.open = !summary.parentElement.open;
  });
  async function hydrateSearch(route) {
    if (!route.query || !siteSearch || siteSearch.results(route.query)) return;
    const current = state;
    const heading = $('[data-results-title]');
    heading.textContent = searchLabels.loading;
    try {
      await siteSearch.load(route.query);
      if (events.signal.aborted || state !== current) return;
      state = resolveRoute(route, model);
      render();
    } catch {
      if (state === current) {
        heading.textContent = searchError;
        terminal.write(searchError);
      }
    }
  }
  function restoreRoute(route, previousSearch) {
    beforeSearch = previousSearch;
    state = resolveRoute(route, model);
    panes.restore(route.pane);
    sourceWindow.hide();
    render();
    updateHead();
    announcement.textContent = findFile(state.currentId)?.title || '';
    void hydrateSearch(route);
    void session.sync(state).then(() => {
      if (!events.signal.aborted) terminal.setPrompt(session.prompt);
    });
  }
  function renderPersonal(personalData) {
    if (events.signal.aborted) return;
    const allTopics = [
      ...publicData.topics,
      ...personalData.topics.map((topic) => ({
        ...topic,
        recordIds: personalData.records
          .filter((record) => record.category === topic.category)
          .map((record) => record.recordId),
        entityIds: personalData.entities.map((entity) => entity.id),
      })),
    ];
    knowledge.entities.splice(
      0,
      knowledge.entities.length,
      ...publicData.entities,
      ...personalData.entities.map((entity) => ({ ...entity, personal: true }))
    );
    knowledge.relations.splice(
      0,
      knowledge.relations.length,
      ...publicData.relations,
      ...personalData.relations.map((edge) => ({ ...edge, personal: true }))
    );
    topics.splice(0, topics.length, ...allTopics);
    records.splice(
      0,
      records.length,
      ...decorateRecords([...publicData.records, ...personalData.records], topics, knowledge)
    );
    const tree = $('[data-personal-tree]');
    if (tree) {
      tree.replaceChildren();
      if (personalData.topics.length) {
        const title = document.createElement('h2');
        title.textContent = '/home/user';
        tree.append(title);
        for (const topic of personalData.topics) {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.personalCategory = topic.category;
          button.textContent = `${topic.title} (${personalData.records.filter((record) => record.category === topic.category).length})`;
          tree.append(button);
        }
      }
    }
    state = resolveRoute(navigation.read(), model);
    if (state.nodeId && !knowledge.entities.some((entity) => entity.id === state.nodeId))
      state = { ...state, nodeId: '', recordFilter: undefined };
    session = makeSession();
    applyState({ ...state });
  }
  personal = createPersonalWorkspace({
    publicData,
    onChange: renderPersonal,
    signal: events.signal,
    report: (message) => {
      announcement.textContent = message;
      terminal?.write(message);
    },
  });
  session = makeSession();
  on(root, 'click', (event) => {
    const directory = event.target.closest('[data-personal-category]');
    if (directory) void session.execute(`cd ${directoryPath(directory.dataset.personalCategory)}`);
  });
  render();
  // Show a real directory listing, without a simulated connection or startup delay.
  void personal.ready.then(() => {
    if (events.signal.aborted) return;
    if (!state.query) void terminal.run('ls -l');
    else void hydrateSearch(navigation.read());
  });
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
