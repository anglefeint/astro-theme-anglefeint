import { directoryPath } from './session.js';
import { atlasContext } from './atlas/model.js';
import { renderFiles, renderAtlas, highlightAtlas, sourceLink, button } from './explorer-dom.js';
import { visibleRecords } from './model.js';
// Native views over the same DL Data records. No fetched copies, separate index or simulated data.
export function createNativeExplorer({
  isMobile = () => false,
  records,
  locale,
  labels,
  base,
  getState,
  execute,
  openWindow,
  signal,
  topics = [],
  knowledge = { entities: [], relations: [] },
  onSelect,
  onView,
}) {
  function find(id) {
    return (
      getState().searchResults?.find((r) => r.recordId === id) ??
      records.find((record) => record.recordId === id)
    );
  }
  function open(kind, id) {
    if (kind === 'graph' && id) {
      onSelect?.(id);
    }
    openWindow(kind);
  }

  const data = { records, topics, locale, labels, knowledge, base };
  function mount(kind, host) {
    const state = { selectedId: getState().currentId };
    host.className = kind === 'files' ? 'dt-explorer' : 'dt-explorer dt-atlas';
    signal.addEventListener('abort', () => state.panEvents?.abort(), { once: true });
    function select(id) {
      selectRow(host, id, state, { find, labels, base });
    }
    bindActions(host, { select, isMobile, execute, onSelect, onView, open, signal });
    return {
      render() {
        const current = getState();
        if (kind === 'files') {
          updateFiles(host, current, state, { data, select });
        } else {
          updateAtlas(host, current, state, data);
        }
      },
    };
  }
  return { mount, open };
}

function selectRow(host, id, state, { find, labels, base }) {
  state.selectedId = id;
  host.querySelectorAll('[data-file-id]').forEach((row) => {
    const selected = row.dataset.fileId === id;
    row.setAttribute('aria-pressed', String(selected));
    row.tabIndex = selected ? 0 : -1;
  });
  const actions = host.querySelector('[data-file-actions]');
  const record = find(id);
  if (actions && record) {
    actions.replaceChildren(
      sourceLink(record, { labels, base }),
      ...(record.siteUrl ? [] : [button(labels.relationMap, 'graph', id)])
    );
  }
}

function updateFiles(host, state, cache, { data, select }) {
  const { records } = data;
  const matches = visibleRecords(records, state);
  if (matches.some((record) => record.recordId === state.currentId)) {
    cache.selectedId = state.currentId;
  }
  const signature = JSON.stringify([
    state.mode,
    state.category,
    state.query,
    matches.map((record) => record.recordId),
  ]);
  if (signature === cache.fileSignature) {
    select(cache.selectedId);
    return;
  }
  cache.fileSignature = signature;
  if (!matches.some((record) => record.recordId === cache.selectedId)) {
    cache.selectedId = matches[0]?.recordId;
  }

  renderFiles(host, state, matches, data);
  select(cache.selectedId);
}

function updateAtlas(host, state, cache, data) {
  const { records, topics, knowledge } = data;
  const context = atlasContext(records, topics, state, knowledge);

  const signature = JSON.stringify([
    state.category,
    state.mode,
    state.query,
    context.view.id,
    context.nodes,
    context.edges,
    context.timeline,
    context.groups,
  ]);

  // Keep the map, scroll position and manually expanded branches on selection.
  if (signature === cache.atlasSignature) {
    highlightAtlas(host, context, data);
    return;
  }
  cache.atlasSignature = signature;

  renderAtlas(host, state, context, { cache, data });
  highlightAtlas(host, context, data);
}

function bindActions(host, { select, isMobile, execute, onSelect, onView, open, signal }) {
  function navigate(id) {
    select(id);
    onSelect?.(id);
  }
  host.addEventListener(
    'click',

    (event) => handleClick(event, host, { isMobile, execute, navigate, open, onSelect, onView }),
    { signal }
  );
  host.addEventListener(
    'keydown',
    (event) => {
      const row = event.target.closest('[data-file-id]');
      if (!row) {
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        void execute(`open ${row.dataset.fileId}`);
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const rows = [...host.querySelectorAll('[data-file-id]')];
        const index = rows.indexOf(row);

        const next = rowIndex(event.key, index, rows.length);
        navigate(rows[next].dataset.fileId);
        rows[next].focus();
      }
    },
    { signal }
  );
  host.addEventListener(
    'dblclick',
    (event) => {
      const row = event.target.closest('[data-file-id]');
      if (row && !isMobile()) {
        void execute(`open ${row.dataset.fileId}`);
      }
    },
    { signal }
  );
}

function rowIndex(key, index, length) {
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return length - 1;
  }
  return Math.max(0, Math.min(length - 1, index + (key === 'ArrowDown' ? 1 : -1)));
}

function handleClick(event, host, { isMobile, execute, navigate, open, onSelect, onView }) {
  const target = event.target.closest('[data-explorer-action]');
  if (!target) {
    return;
  }
  const { explorerAction: action, value } = target.dataset;
  if (action === 'directory') {
    void execute(`cd ${directoryPath(value)}`);
  }
  if (action === 'select') {
    if (isMobile()) {
      void execute(`open ${value}`);
    } else {
      navigate(value);
    }
  }
  if (action === 'graph') {
    open('graph', value);
  }
  if (action === 'atlas-related') {
    onSelect?.(value);
    focusAction(host, 'atlas-select', value, true);
    return;
  }
  if (action === 'atlas-select') {
    if (event.target.closest('summary')) {
      event.preventDefault();
    }
    onSelect?.(value);

    focusAction(host, action, value);
  }
  if (action === 'atlas-reset') {
    onSelect?.('');
  }
  if (action === 'atlas-view') {
    onView?.(value);

    focusAction(host, action, value);
  }
}

function focusAction(host, action, value, reveal = false) {
  host.querySelectorAll('[data-explorer-action]').forEach((node) => {
    if (node.dataset.explorerAction === action && node.dataset.value === value) {
      if (reveal) {
        const section = node.closest('details');
        if (section) {
          section.open = true;
        }
      }
      node.focus();
    }
  });
}
