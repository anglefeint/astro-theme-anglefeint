import { createSiteSearch } from './site-search.js';
import { createNavigation, resolveRoute } from './navigation/index.js';
import { getDataLabels } from './labels.js';
import { readPreferences } from './personal/preferences.js';
import { createPersonalWorkspace } from './personal/workspace.js';
import { createDataTerminalSession, directoryPath } from './session.js';
import { createSourceTabs } from './tabs.js';
import { opensExternally, sourceUrl, launchSource } from './opening.js';
import { createNativeExplorer } from './explorer.js';
import { createExternalConfirmation } from './confirm.js';
import { mountPanes } from './panes.js';
import { createPageNavigation } from './page-navigation.js';
import { createPageRenderer } from './page-render.js';
import { mountConsole } from './page-console.js';
import { bindPageEvents } from './page-events.js';
import { mergePersonal, renderPersonalTree } from './personal/merge.js';
let disposeTerminal;

export function initDataTerminal({ searchIndex } = {}) {
  disposeTerminal?.();
  const root = document.querySelector('[data-terminal]');
  const payload = document.getElementById('dl-data-payload');
  if (!root || !payload) {
    return;
  }

  const { page, model, publicData } = readPage(root, payload, searchIndex);
  const { events, base } = page;
  const docked = new Map();
  const navigation = createNavigation({
    base,
    signal: events.signal,
    restore: (...args) => actions.restoreRoute(...args),
  });
  const initialRoute = navigation.read();
  // The workspace replaces its session after every personal data merge.
  // Event handlers must always consult the current session and selection.
  const live = {
    state: resolveRoute(initialRoute, model),
    opening: false,
    beforeSearch: window.history.state?.dlBeforeSearch,
  };
  const panes = mountPanes(root, events.signal, initialRoute.pane, (pane) =>
    actions.switchPane(pane)
  );
  const { render, renderFooter } = createPageRenderer(page, model.records, live, docked);
  const sourceWindow = windowCommands(page, live, model.records, render);
  const actions = createPageNavigation(page, live, model, {
    render,
    navigation,
    sourceWindow,
    panes,
  });
  const explorer = mountExplorer(page, live, model, { actions, panes, docked });

  function makeSession() {
    return createSession(page, live, model, { actions, explorer, sourceWindow });
  }
  live.session = makeSession();

  mountConsole(page, live, {
    siteSearch: model.siteSearch,
    sourceWindow,
    renderFooter,
    switchPane: actions.switchPane,
    panes,
    preferences: page.preferences,
  });
  bindPageEvents(page, live, { ...actions, panes }, model);
  mountPersonal(page, live, model, {
    makeSession,
    publicData,
    navigation,
    applyState: actions.applyState,
  });

  startPage(page, live, { render, actions, navigation });
}

function startPage({ root, events, on }, live, { render, actions, navigation }) {
  on(root, 'click', (event) => {
    const directory = event.target.closest('[data-select-category]');
    if (directory) {
      event.preventDefault();
      const category = directory.dataset.selectCategory;
      actions.applyState(
        {
          ...live.state,
          mode: 'browse',
          query: '',
          category,
          cwd: directoryPath(category),
          nodeId: '',
          recordFilter: undefined,
        },
        { pane: 'files' }
      );
      void live.session.sync(live.state).then(() => live.terminal?.setPrompt(live.session.prompt));
    }
  });
  render();
  // Show a real directory listing, without a simulated connection or startup delay.
  void live.personal.ready.then(() => {
    if (events.signal.aborted) {
      return;
    }
    if (!live.state.query) {
      void live.terminal.run('ls -l');
    } else {
      void actions.hydrateSearch(navigation.read());
    }
  });

  function dispose() {
    events.abort();
    live.terminal.dispose();
    live.sourceTabs.dispose();
    if (disposeTerminal === dispose) {
      disposeTerminal = undefined;
    }
  }
  disposeTerminal = dispose;
  on(window, 'pagehide', dispose);
  on(document, 'astro:before-swap', dispose);
}

function createSession(page, live, model, { actions, explorer, sourceWindow }) {
  const { siteSearch, records, topics } = model;
  const { labels, terminalLabels, searchError } = page;
  const { applyState } = actions;
  return createDataTerminalSession({
    siteSearch,
    searchError,
    records,
    topics,
    personal: live.personal,
    labels: { ...labels, ...terminalLabels },
    getState: () => live.state,
    onState: applyState,
    windowCommands: sourceWindow,
    tools: explorer,
  });
}

function readPage(root, payload, searchIndex) {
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

  const preferences = readPreferences();
  const labels = getDataLabels(locale);
  const events = new AbortController();

  function $(selector) {
    return root.querySelector(selector);
  }
  const announcement = $('[data-announcement]');

  const searchRoot = document.querySelector('[data-search]');
  const siteSearch = searchRoot ? createSiteSearch(records, searchIndex) : undefined;
  const searchLabels = searchRoot && JSON.parse(searchRoot.dataset.labels);
  const searchError = searchLabels?.error;

  const model = { siteSearch, records, topics, knowledge, initialId, defaultCategory };

  function on(target, name, handler) {
    target?.addEventListener(name, handler, { signal: events.signal });
  }
  return {
    page: {
      root,
      events,
      on,
      $,
      base,
      locale,
      labels,
      terminalLabels,
      announcement,
      preferences,
      searchLabels,
      searchError,
    },
    model,
    publicData,
  };
}

function windowCommands({ root, events, labels }, live, records, render) {
  const externalConfirmation = createExternalConfirmation({ root, labels, signal: events.signal });

  return {
    reveal(record) {
      live.opening = false;
      if (!record) {
        live.opening = true;
        return;
      }
      launchSource(record, {
        external: (url) => externalConfirmation.request(url),
        embed: () => {
          live.opening = true;
        },
      });
    },
    hide() {
      live.opening = false;
      live.sourceTabs.hideAll();
    },
    async command(command) {
      if (live.sourceTabs.activeId?.startsWith('tool-') && command !== 'open') {
        return live.sourceTabs.command(command);
      }
      if (['open', 'restore', 'maximize'].includes(command)) {
        const record = records.find((r) => r.recordId === live.state.currentId);
        if (record && opensExternally(record)) {
          this.reveal(record);
          return { lines: [sourceUrl(record)] };
        }
        live.opening = true;
        render();
      }
      return (await live.sourceTabs.command(command)) || { lines: [] };
    },
  };
}

function mountExplorer(page, live, { records, topics, knowledge }, { actions, panes, docked }) {
  const { root, events, $, labels, locale, base } = page;
  const { applyState, selectRecord } = actions;
  const explorer = createNativeExplorer({
    isMobile: () => panes.mobile,
    signal: events.signal,
    records,
    topics,
    knowledge,
    onSelect: selectRecord,
    onView: (atlasView) => {
      applyState({ ...live.state, atlasView });
    },
    locale,
    labels,
    base,
    getState: () => live.state,
    execute: (command) => live.session.execute(command),
    openWindow: (kind) => {
      const view = docked.get(kind);
      if (view) {
        panes.select(kind);
        view.render();
        $(`[data-docked-${kind}]`)?.focus({ preventScroll: true });
        $(`[data-docked-${kind}]`)?.scrollIntoView?.({ block: 'nearest' });
      } else {
        live.sourceTabs.open({
          recordId: `tool-${kind}`,
          native: kind,
          title: kind === 'files' ? labels.fileBrowser : labels.relationMap,
        });
      }
    },
  });
  for (const kind of ['files', 'graph']) {
    const host = $(`[data-docked-${kind}]`);
    if (host) {
      docked.set(kind, explorer.mount(kind, host));
    }
  }
  live.sourceTabs = createSourceTabs({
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
      live.sourceTabs.focus(id);
      const record = records.find((r) => r.recordId === id);
      if (record) {
        applyState({ ...live.state, currentId: id });
      }
    },
    onEmpty: () => {
      document.title = 'DL Data';
    },
  });

  return explorer;
}

function mountPersonal(
  { events, announcement, $ },
  live,
  model,
  { publicData, makeSession, navigation, applyState }
) {
  const { knowledge } = model;
  function renderPersonal(personalData) {
    if (events.signal.aborted) {
      return;
    }

    mergePersonal(model, publicData, personalData);
    renderPersonalTree($('[data-personal-tree]'), personalData);
    live.state = resolveRoute(navigation.read(), model);
    if (
      live.state.nodeId &&
      !knowledge.entities.some((entity) => entity.id === live.state.nodeId)
    ) {
      live.state = { ...live.state, nodeId: '', recordFilter: undefined };
    }
    live.session = makeSession();
    applyState({ ...live.state });
  }
  live.personal = createPersonalWorkspace({
    publicData,
    onChange: renderPersonal,
    signal: events.signal,
    report: (message) => {
      announcement.textContent = message;
      live.terminal?.write(message);
    },
  });
  live.session = makeSession();
}
