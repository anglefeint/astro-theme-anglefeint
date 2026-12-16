import { recordsForNode } from './atlas/knowledge.js';
import { directoryPath } from './session.js';
export function bindPageEvents(
  { root, $, on },
  live,
  { panes, selectRecord, applyState, exitSearch },
  model
) {
  on(root, 'click', (event) => click(event, live, { panes, selectRecord, exitSearch }));
  on(document, 'keydown', (event) => {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      root.hasAttribute('data-terminal-reading') ||
      document.querySelector('dialog[open]:not([data-source-minimized])') ||
      event.isComposing ||
      (event.target.closest?.('input,textarea,select') &&
        (event.target !== $('[data-command-input]') || event.target.value))
    ) {
      return;
    }
    if (live.state.mode === 'search') {
      exitSearch();
    } else if (root.dataset.pane) {
      panes.reset();
    }
  });

  on(root, 'dblclick', (event) => {
    if (plainClick(event)) {
      openLink(event, live);
    }
  });
  on(root, 'keydown', (event) => {
    if (event.key === 'Enter') {
      openLink(event, live);
    }
  });
  on($('[data-tree]'), 'click', (event) => selectFolder(event, live.state, model, applyState));
}

function plainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function openLink(event, live) {
  const link = event.target.closest('[data-open]');
  if (!link || link.closest('[data-file-actions]')) {
    return;
  }
  event.preventDefault();
  void live.session.execute(`open ${link.dataset.open}`);
}

function click(event, live, { panes, selectRecord, exitSearch }) {
  if (!plainClick(event)) {
    return;
  }
  const action = event.target.closest('[data-source-action]');
  if (action) {
    const viewer = action.closest('[data-source-window]');
    void live.sourceTabs.command(action.dataset.sourceAction, viewer?.dataset.sourceWindow);
    return;
  }
  const link = event.target.closest('[data-open]');
  if (link) {
    event.preventDefault();
    if (link.closest('[data-file-actions]')) {
      void live.session.execute(`open ${link.dataset.open}`);
      return;
    }
    selectRecord(link.dataset.open, 'files');
  }
  if (event.target.closest('[data-restore-pane]')) {
    panes.reset();
  }
  if (event.target.closest('[data-reset]')) {
    exitSearch();
  }
}

function selectFolder(event, state, { records, knowledge }, applyState) {
  const summary = event.target.closest('summary');
  if (!summary) {
    return;
  }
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
  if (category === undefined) {
    return;
  }
  event.preventDefault();
  // Expanding a topic is a tree-only action; selecting a file owns record navigation.
  summary.parentElement.open = !summary.parentElement.open;
}
