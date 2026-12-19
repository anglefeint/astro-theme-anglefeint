import { resolveRoute } from './navigation/index.js';
import { visibleRecords, inDirectory, primaryCategory } from './model.js';
import { recordsForNode } from './atlas/knowledge.js';
import { directoryPath } from './session.js';
import { updateHead } from './page-render.js';
export function createPageNavigation(
  page,
  live,
  model,
  { render, navigation, sourceWindow, panes }
) {
  const { root } = page;

  function switchPane(pane) {
    if (pane === 'directory' && live.state.mode === 'search') {
      return exitSearch(pane);
    }
    if (pane === root.dataset.pane) {
      return;
    }
    applyState(live.state, { pane });
  }

  return {
    applyState,
    switchPane,
    selectRecord: (id, pane) => selectRecord(id, pane, { page, live, model, applyState }),
    exitSearch,
    restoreRoute,
    hydrateSearch: (route) => hydrateSearch(route, page, live, { model, render }),
  };

  function exitSearch(pane = 'files') {
    const { $ } = page;
    if (live.state.mode !== 'search') {
      return;
    }
    const target = live.beforeSearch ?? { ...live.state, mode: 'browse', query: '', atlasView: '' };
    if (!panes.mobile) {
      panes.reset();
    }
    applyState(target, { preserveSection: true, pane });
    void live.session.sync(live.state).then(() => live.terminal.setPrompt(live.session.prompt));
    if (pane === 'directory') {
      return;
    }
    $('[data-docked-files]')?.focus({ preventScroll: true });
    $('[data-file-id][aria-pressed="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }

  function restoreRoute(route, previousSearch) {
    live.beforeSearch = previousSearch;
    live.state = resolveRoute(route, model);
    panes.restore(route.pane);
    sourceWindow.hide();
    render();
    updateHead();

    announce(page, live, model);
    void hydrateSearch(route, page, live, { model, render });
    void live.session.sync(live.state).then(() => {
      if (!page.events.signal.aborted) {
        live.terminal.setPrompt(live.session.prompt);
      }
    });
  }

  function applyState(next, options = {}) {
    const { preserveSection = false, pane = root.dataset.pane || 'files' } = options;
    if (page.events.signal.aborted) {
      return;
    }
    const { siteSearch, records } = model;
    // Revisit the query if the user changes panes while a shared link is loading.
    const loading = next.query && siteSearch && !siteSearch.results(next.query);

    const change = planTransition(next, pane, live, { records, preserveSection });
    pushTransition(change, live, model, { panes, navigation, root });
    render({ revealSelection: options.revealSelection });
    updateHead();

    if (loading) {
      void hydrateSearch(navigation.read(), page, live, { model, render });
    }
    if (live.session) {
      live.terminal?.setPrompt(live.session.prompt);
    }

    announce(page, live, model);
  }
}

function planTransition(next, pane, live, { records, preserveSection }) {
  const previous = live.state;
  if (next.mode === 'search' && previous.mode !== 'search') {
    live.beforeSearch = previous;
    next = { ...next, atlasView: '' };
  }
  if (next.mode !== 'search') {
    live.beforeSearch = undefined;
  }

  const selected = resolveSelection(next, previous, records, preserveSection);
  const searching =
    next.mode === 'search' && (previous.query !== next.query || previous.mode !== next.mode);
  if (searching) {
    pane = 'files';
  }

  return { selected, searching, pane };
}

function pushTransition({ selected, searching, pane }, live, model, { panes, navigation, root }) {
  if (
    JSON.stringify(live.state) !== JSON.stringify(selected) ||
    (panes.mobile && pane !== root.dataset.pane)
  ) {
    const route = navigation.push(selected, pane, live.beforeSearch);
    live.state = resolveRoute(route, model);
    panes.sync(route.pane);
    if (!panes.mobile && searching && root.dataset.pane) {
      panes.select('files');
    }
  }
}

function resolveSelection(next, previous, records, preserveSection) {
  if (next.category !== previous.category) {
    next = {
      ...next,
      ...(!preserveSection ? { nodeId: '', recordFilter: undefined } : {}),
      atlasView: preserveSection ? next.atlasView : '',
    };
  }
  const matches = visibleRecords(records, next);

  return matches.some((record) => record.recordId === next.currentId)
    ? next
    : { ...next, currentId: matches[0]?.recordId || '' };
}

function findFile(id, { state }, { records }) {
  return (
    state.searchResults?.find((r) => r.recordId === id) ?? records.find((r) => r.recordId === id)
  );
}

function announce({ announcement }, live, model) {
  announcement.textContent = findFile(live.state.currentId, live, model)?.title || '';
}

function selectRecord(id, pane, { page: { root }, live, model, applyState }) {
  const { records, knowledge } = model;
  const { state } = live;
  if (pane === undefined) {
    pane = root.dataset.pane || 'files';
  }
  if (!id || id === state.nodeId) {
    applyState({ ...state, nodeId: '', recordFilter: undefined });
    return;
  }
  const record = findFile(id, live, model);
  if (!record) {
    if (knowledge.entities.some((entity) => entity.id === id)) {
      applyState({
        ...state,
        nodeId: id,
        recordFilter: recordsForNode(records, knowledge, id),
      });
    }
    return;
  }
  const matches = visibleRecords(records, state);
  if (matches.includes(record)) {
    applyState({ ...state, currentId: id }, { pane });
  } else if (inDirectory(record, state.category)) {
    applyState({ ...state, currentId: id, nodeId: '', recordFilter: undefined }, { pane });
  } else {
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

    void live.session?.sync(live.state).then(() => live.terminal?.setPrompt(live.session.prompt));
  }
  root.querySelectorAll('[data-file-id]').forEach((row) => {
    if (row.dataset.fileId === id) {
      row.scrollIntoView?.({ block: 'nearest' });
    }
  });
}

async function hydrateSearch(
  route,
  { $, events, searchLabels, searchError },
  live,
  { model, render }
) {
  const { siteSearch } = model;
  if (!route.query || !siteSearch || siteSearch.results(route.query)) {
    return;
  }
  const current = live.state;
  const heading = $('[data-results-title]');
  heading.textContent = searchLabels.loading;
  try {
    await siteSearch.load(route.query);
    if (events.signal.aborted || live.state !== current) {
      return;
    }
    live.state = resolveRoute(route, model);
    render();
  } catch {
    if (live.state === current) {
      heading.textContent = searchError;
      live.terminal.write(searchError);
    }
  }
}
