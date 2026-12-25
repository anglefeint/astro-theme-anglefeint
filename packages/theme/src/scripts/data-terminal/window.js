import { createWindowDrag } from './drag.js';
// Independent, non-modal source window; the terminal remains usable behind it.
export function createSourceWindow({
  root,
  viewer,
  signal,
  onClose,
  headerRoot,
  isActive,
  initialOffset,
}) {
  let opened = false;
  let placed = false;
  const drag = createWindowDrag({
    root,
    viewer,
    handle: viewer.querySelector('[data-source-drag]'),
    signal,
    topBoundary: () => headerRoot.querySelector('.dt-header').getBoundingClientRect().bottom,
  });
  function reveal() {
    if (signal.aborted) {
      return;
    }
    opened = true;
    showViewer(root, viewer, drag, placed ? 0 : initialOffset);
    placed = true;
    drag.clamp();
    viewer.querySelector('[data-source-action="close"]').focus();
  }
  function hide() {
    drag.cancel();
    opened = false;
    viewer.close();
    viewer.hidden = true;
    root.removeAttribute('data-source-minimized');
    root.removeAttribute('data-source-maximized');
  }

  function close() {
    onClose();
  }

  bindEscape(signal, () => opened && isActive(), close);
  return {
    reveal,
    hide,
    command: createWindowCommand({ root, signal }, { reveal, close, isOpen: () => opened }),
    dispose() {
      hide();
    },
  };
}

function bindEscape(signal, isActive, close) {
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && isActive() && !event.defaultPrevented) {
        event.preventDefault();
        close();
      }
    },
    { signal }
  );
}

function createWindowCommand({ root, signal }, { reveal, close, isOpen }) {
  return function runCommand(command) {
    if (command === 'maximize') {
      reveal();
      root.setAttribute('data-source-maximized', '');
      return { lines: [command] };
    }
    if (signal.aborted) {
      return { lines: [] };
    }
    if (command === 'close') {
      close();
    } else if (command === 'minimize') {
      root.removeAttribute('data-source-maximized');
      if (isOpen()) {
        root.setAttribute('data-source-minimized', '');
      }
    } else {
      root.removeAttribute('data-source-maximized');
      reveal();
    }
    return { lines: [command === 'close' ? 'close → open' : command] };
  };
}

function showViewer(root, viewer, drag, initialOffset) {
  viewer.hidden = false;
  if (!viewer.open) {
    viewer.show();
  }
  root.removeAttribute('data-source-minimized');
  if (initialOffset) {
    const rect = viewer.getBoundingClientRect();
    drag.setPosition(rect.left + initialOffset, rect.top + initialOffset);
  }
}
