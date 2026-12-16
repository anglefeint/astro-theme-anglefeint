import { searchFiles } from '../../search/client.js';
import { writePreferences } from './personal/preferences.js';
import { mountFunctionKeys } from './function-keys.js';
import { createTerminal } from '../terminal/controller.js';

export function mountConsole(
  page,
  live,
  { siteSearch, sourceWindow, renderFooter, switchPane, panes, preferences }
) {
  const { root, $, events, terminalLabels } = page;
  const commandSection = $('.dt-command');
  commandSection.hidden = false;
  // Reuse the same native terminal input/renderer as About, with a separate command model.
  live.terminal = createTerminal({
    root: $('[data-command-surface]'),
    inputElement: $('[data-command-input]'),
    outputElement: $('[data-command-output]'),
    prompt: live.session.prompt,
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
    onCommand: (input) => live.session.execute(input),
    onComplete: (input) => {
      return complete(input, live, siteSearch);
    },
    onModeChange: (mode) => {
      root.toggleAttribute('data-terminal-reading', mode === 'reader');
      if (mode === 'reader') {
        sourceWindow.hide();
      }
      renderFooter();
    },
    signal: events.signal,
  });

  bindConsole(page, live.terminal, { siteSearch, panes, preferences, switchPane, commandSection });
}

function complete(input, live, siteSearch) {
  function finish(files) {
    const result = live.session.completion(input, files);
    if (result.candidates.length > 1) {
      live.terminal.write(
        result.candidates.slice(0, 20).join('  ') + (result.candidates.length > 20 ? ' …' : '')
      );
    }
    return result.input;
  }
  return siteSearch && /^search\s/i.test(input)
    ? searchFiles().then(finish, () => finish())
    : finish();
}

function bindConsole(
  { root, $, events, labels, on },
  terminal,
  { siteSearch, panes, preferences, switchPane, commandSection }
) {
  mountFunctionKeys({
    root,
    terminal,
    searchEnabled: Boolean(siteSearch),
    signal: events.signal,
    switchPane: panes.invoke,
  });
  if (siteSearch) {
    on($('[data-touch-search]'), 'click', () => terminal.setInput('search '));
  }
  on($('.dt-skip'), 'click', (event) => {
    event.preventDefault();
    if (panes.mobile) {
      switchPane('terminal');
    }
    terminal.setFocused(true);
  });
  const toggle = $('[data-console-toggle]');
  function expandConsole(expanded) {
    root.toggleAttribute('data-console-expanded', expanded);
    preferences.expanded = expanded;
    writePreferences(preferences);
    toggle?.setAttribute('aria-expanded', String(expanded));
    if (toggle) {
      toggle.textContent = expanded ? labels.collapseTerminal : labels.expandTerminal;
    }
    if (expanded) {
      commandSection.scrollIntoView?.({ block: 'nearest' });
    }
  }
  expandConsole(preferences.expanded);
  on(commandSection, 'focusin', () => expandConsole(true));
  on(commandSection, 'focusout', (event) => {
    if (!commandSection.contains(event.relatedTarget)) {
      expandConsole(false);
    }
  });
  on(commandSection, 'click', (event) => {
    if (event.target.closest('[data-console-toggle]')) {
      return;
    }
    expandConsole(true);
    terminal.setFocused(true);
  });
  on(toggle, 'click', () => {
    const expanded = !root.hasAttribute('data-console-expanded');
    expandConsole(expanded);
    if (expanded) {
      terminal.setFocused(true);
    } else {
      terminal.setFocused(false);
    }
  });
  on(root, 'pointerdown', (event) => {
    if (!commandSection.contains(event.target)) {
      expandConsole(false);
    }
  });
}
