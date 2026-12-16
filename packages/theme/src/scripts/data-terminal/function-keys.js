const KEYS = { F1: 'help', F2: 'files', F3: 'search', F4: 'random', F5: 'graph' };
// Function-strip input only; command execution remains in the existing shell.
export function mountFunctionKeys({ root, terminal, signal, switchPane, searchEnabled = true }) {
  const bar = root.querySelector('[data-function-keys]');
  if (!bar) {
    return;
  }
  bar.hidden = false;
  function invoke(action) {
    if (root.hasAttribute('data-terminal-reading')) {
      return;
    }
    if (switchPane?.(action)) {
      return;
    }
    if (action === 'search') {
      terminal.setInput('search ');
      return;
    }
    const command = { help: 'help', files: 'files', random: 'random', graph: 'graph' }[action];
    if (!command) {
      return;
    }
    if (action === 'help') {
      terminal.setFocused(true);
    }
    void terminal.run(command);
  }
  bar.addEventListener(
    'click',
    (event) => {
      const pane = event.target.closest('button[data-pane]');
      if (pane) {
        return switchPane?.(pane.dataset.pane);
      }
      const button = event.target.closest('[data-console-action]');
      if (button) {
        invoke(button.dataset.consoleAction);
      }
    },
    { signal }
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (
        !KEYS[event.key] ||
        (event.key === 'F3' && !searchEnabled) ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing ||
        event.repeat ||
        root.hasAttribute('data-terminal-reading')
      ) {
        return;
      }
      event.preventDefault();
      invoke(KEYS[event.key]);
    },
    { signal }
  );
}
