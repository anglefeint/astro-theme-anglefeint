import { createWindowDrag } from './drag.js';
// Independent, non-modal source window; the terminal remains usable behind it.
export function createSourceWindow({
  root,
  viewer,
  frame,
  render,
  signal,
  onClose,
  fullscreenRoot = root,
  headerRoot = root,
  isActive = () => true,
  nativeFullscreen = true,
  initialOffset = 0,
}) {
  const fullscreen = createFullscreen(root, fullscreenRoot, signal, nativeFullscreen);
  let opened = false;
  let previousFocus;
  let placed = false;
  const drag = createWindowDrag({
    root,
    viewer,
    handle: viewer?.querySelector('[data-source-drag]'),
    signal,
    topBoundary: () => headerRoot.querySelector('.dt-header')?.getBoundingClientRect().bottom || 0,
  });
  function reveal() {
    if (signal.aborted) {
      return;
    }
    if (!opened) {
      previousFocus = document.activeElement;
    }
    opened = true;
    showViewer(root, viewer, drag, placed ? 0 : initialOffset);
    placed = true;
    drag.clamp();
    viewer?.querySelector('[data-source-action="close"]')?.focus();
  }
  function hide(restoreFocus = true) {
    drag.cancel();
    opened = false;
    viewer?.close?.();
    if (viewer) {
      viewer.hidden = true;
    }
    root.removeAttribute('data-source-open');
    root.removeAttribute('data-source-minimized');
    root.removeAttribute('data-source-maximized');
    if (restoreFocus) {
      previousFocus?.focus?.({ preventScroll: true });
    }
    void fullscreen.exit().catch(() => {});
  }

  function close() {
    if (onClose) {
      onClose();
    } else {
      if (frame) {
        frame.src = 'about:blank';
      }
      hide();
    }
  }

  bindEscape(signal, () => opened && isActive(), close, fullscreen);
  return {
    get visible() {
      return opened;
    },
    reveal,
    hide,
    command: createWindowCommand(
      { root, render, fullscreen, signal },
      { reveal, close, isOpen: () => opened }
    ),
    dispose() {
      hide(false);
      drag.dispose();
      void fullscreen.exit().catch(() => {});
    },
  };
}

function bindEscape(signal, isActive, close, fullscreen) {
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && isActive() && !event.defaultPrevented) {
        event.preventDefault();
        close();
        void fullscreen.exit().catch(() => {});
      }
    },
    { signal }
  );
}

function createWindowCommand({ root, render, fullscreen, signal }, { reveal, close, isOpen }) {
  return async function runCommand(command) {
    if (command === 'maximize') {
      reveal();
      render();
      root.setAttribute('data-source-maximized', '');

      return fullscreen.enter();
    }
    try {
      await fullscreen.exit();
    } catch {
      return { lines: [`${command} → F11`] };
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
      render();
    }
    return { lines: [command === 'close' ? 'close → open' : command] };
  };
}

function createFullscreen(root, fullscreenRoot, signal, nativeFullscreen) {
  let ownedFullscreen = false;
  document.addEventListener(
    'fullscreenchange',
    () => {
      if (document.fullscreenElement !== fullscreenRoot) {
        ownedFullscreen = false;
        root.removeAttribute('data-source-maximized');
      }
    },
    { signal }
  );

  return { enter, exit };
  async function enter() {
    if (!nativeFullscreen) {
      return { lines: ['maximize'] };
    }
    if (!document.fullscreenEnabled || !fullscreenRoot.requestFullscreen) {
      return { lines: ['maximize → F11'] };
    }
    try {
      if (document.fullscreenElement !== fullscreenRoot) {
        await fullscreenRoot.requestFullscreen({ navigationUI: 'hide' });
      }
      if (signal.aborted) {
        if (document.fullscreenElement === fullscreenRoot) {
          await document.exitFullscreen();
        }
        return { lines: [] };
      }
      ownedFullscreen = true;
      return { lines: ['maximize'] };
    } catch {
      return { lines: ['maximize → F11'] };
    }
  }

  async function exit() {
    if (ownedFullscreen && document.fullscreenElement === fullscreenRoot) {
      ownedFullscreen = false;
      try {
        await document.exitFullscreen();
      } catch (error) {
        ownedFullscreen = document.fullscreenElement === fullscreenRoot;
        throw error;
      }
    }
  }
}

function showViewer(root, viewer, drag, initialOffset) {
  if (viewer) {
    viewer.hidden = false;
    if (!viewer.open) {
      viewer.show?.();
    }
  }
  root.setAttribute('data-source-open', '');
  root.removeAttribute('data-source-minimized');
  if (initialOffset && viewer?.getBoundingClientRect) {
    const rect = viewer.getBoundingClientRect();
    drag.setPosition(rect.left + initialOffset, rect.top + initialOffset);
  }
}
