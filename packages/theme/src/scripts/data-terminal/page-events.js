import { recordsForNode } from './atlas/knowledge.js';
import { directoryPath } from './session.js';
export function bindPageEvents(
  { root, $, on },
  live,
  { panes, selectRecord, applyState, exitSearch },
  model
) {
  on(root, 'click', (event) => {
    const summary = event.target.closest('[data-menu-folder] > summary');
    const folder = summary?.parentElement;
    const topic = event.target.closest('[data-select-category]')?.dataset.selectCategory;
    const category = topic || (panes.mobile && folder?.dataset.category);
    if (category || folder?.dataset.topicSection) {
      event.preventDefault();
      selectFolder(live, model, applyState, { folder, category, mobile: panes.mobile });
      return;
    }
    click(event, live, { panes, selectRecord, exitSearch });
  });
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

function selectFolder(live, model, applyState, { folder, category, mobile }) {
  const { state } = live;
  const section = folder?.dataset.topicSection;
  const inTree = mobile && Boolean(folder);
  if (inTree) {
    folder.open = !folder.open;
    // Closing an unrelated branch must not change the active file list.
    if (!folder.open && (!section || state.nodeId !== section)) {
      return;
    }
  }
  if (section) {
    selectSection(state, model, applyState, { folder, section, mobile });
    return;
  }

  applyState(
    {
      ...state,
      mode: 'browse',
      query: '',
      category,
      cwd: directoryPath(category),
      nodeId: '',
      recordFilter: undefined,
    },
    { pane: inTree ? 'directory' : 'files', revealSelection: !inTree }
  );
  void live.session.sync(live.state).then(() => live.terminal?.setPrompt(live.session.prompt));
}

function selectSection(state, { records, knowledge }, applyState, { folder, section, mobile }) {
  const category = folder.closest('[data-category]')?.dataset.category || state.category;
  const closing = mobile ? !folder.open : state.category === category && state.nodeId === section;
  applyState(
    {
      ...state,
      category,
      cwd: directoryPath(category),
      nodeId: closing ? '' : section,
      recordFilter: closing ? undefined : recordsForNode(records, knowledge, section),
    },
    { preserveSection: true, revealSelection: !mobile }
  );
  folder.open = !closing;
}
