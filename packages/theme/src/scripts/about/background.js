import { createFilesystem } from '../terminal/filesystem.js';
import { createTerminalSession } from '../terminal/session.js';
import { createTerminalLoader } from '../terminal/loader.js';
import { createTerminal } from '../terminal/controller.js';

// About owns activation/layout policy; terminal rendering is page-independent.
export function initTerminalBackground(runtimeConfig, prefersReducedMotion, aboutWindow) {
  const root = document.querySelector('.hacker-bg-terminal, .hacker-bg-canvas');
  if (!root) {
    return () => {};
  }
  const listeners = new AbortController();
  const backgroundLines = runtimeConfig.effects?.backgroundLines;
  const lines = Array.isArray(backgroundLines) ? backgroundLines : [];
  const config = runtimeConfig.terminal;
  const loader = createTerminalLoader({ signal: listeners.signal });
  let terminal;
  let reading = false;
  const session = createSession(config, loader);
  terminal = createTerminal({
    root,
    inputElement: document.querySelector('.terminal-backdrop__input'),
    outputElement: document.querySelector('.terminal-backdrop__log'),
    prompt: session?.prompt,
    labels: config?.labels,
    onModeChange: (mode) => {
      reading = mode === 'reader';
      root.closest('.terminal-backdrop')?.classList.toggle('terminal-backdrop--reading', reading);
      position();
    },
    ...sessionHandlers(session, aboutWindow, listeners.signal),
    acceptsWheel: (event) =>
      !(
        event.target instanceof Element &&
        event.target.closest(
          '.about-shell,header,footer,.hacker-modal-overlay,.music-deck,.hacker-sidebar,button,a,input,textarea'
        )
      ),
    lines: session ? [config.labels.hint] : lines,
    reducedMotion: prefersReducedMotion,
    signal: listeners.signal,
  });
  function position() {
    const header = document.querySelector('header');
    terminal.scheduleResize({
      y: reading ? 32 : Math.max(80, (header?.getBoundingClientRect().bottom || 56) + 26),
    });
  }
  position();
  // Startup uses the exact same JSON-backed command engine as user input.
  if (session) {
    void terminal.run('pwd');
  }
  const header = document.querySelector('header');
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(position) : null;
  if (header) {
    observer?.observe(header);
  }
  window.addEventListener('resize', position, { signal: listeners.signal, passive: true });
  document.addEventListener(
    'click',
    (event) => {
      const blocked =
        event.target instanceof Element &&
        event.target.closest(
          '.about-shell, header, footer, .music-deck, .hacker-sidebar, .hacker-modal-overlay, .oracle-passage, button, a, input, textarea, select, [contenteditable]'
        );
      terminal.setFocused(!blocked);
    },
    { signal: listeners.signal }
  );
  return () => {
    listeners.abort();
    observer?.disconnect();
    loader.dispose();
    terminal.dispose();
  };
}

function createSession(config, loader) {
  return config
    ? createTerminalSession({
        filesystem: createFilesystem(config.entries),
        cwd: config.cwd,
        labels: config.labels,
        readFile: (file) => loader.read(file),
      })
    : null;
}

function sessionHandlers(session, aboutWindow, signal) {
  if (!session) {
    return { onComplete: undefined, onCommand: undefined };
  }
  return {
    onComplete(input) {
      const completed = aboutWindow?.complete(input);
      return completed && completed !== input ? completed : session.complete(input);
    },
    async onCommand(input) {
      const windowResult = await aboutWindow?.command(input);
      if (windowResult) {
        return { ...windowResult, prompt: session.prompt };
      }
      const result = await session.execute(input);
      if (input.trim() === 'help') {
        result.lines.push('open · close · minimize · maximize · restore');
      }
      if (signal.aborted) {
        return;
      }
      return { ...result, prompt: session.prompt };
    },
  };
}
