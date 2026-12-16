import { connectView } from './view.js';
import { createTerminalReader } from './reader.js';
import { createTerminalRenderer } from './renderer.js';
import { bindInput } from './input.js';

const defaultColors = {
  background: '#08080a',
  command: 'rgba(232, 197, 135, 0.86)',
  message: 'rgba(190, 188, 181, 0.72)',
  listing: 'rgba(150, 150, 160, 0.58)',
  text: 'rgba(171, 171, 180, 0.64)',
  cursor: 'rgba(239, 189, 102, 0.9)',
};

// Input/transcript lifecycle; commands and document readers are injected by the host.
export function createTerminal(options = {}) {
  const {
    inputElement,
    outputElement,
    interactive = true,
    maxInputLength = 512,
    maxHistory = 50,
    onCommand,
    onComplete,
    onModeChange = () => {},
    acceptsWheel,
    labels = {},
    signal,
  } = options;
  const renderer = mountRenderer(options);
  if (!renderer || signal?.aborted) {
    if (inputElement) {
      inputElement.disabled = true;
    }
    renderer?.dispose();
    return inactiveTerminal();
  }
  if (inputElement) {
    inputElement.disabled = !interactive;
  }

  const state = createState(options);
  const listeners = new AbortController();
  const ownSignal = listeners.signal;
  const view = connectView(state, renderer, {
    interactive,
    acceptsWheel,
    inputElement,
    labels,
    ownSignal,
  });
  const commands = commandRunner(
    state,
    { inputElement, outputElement, labels, onCommand, onModeChange, maxInputLength, maxHistory },
    view.draw
  );
  if (interactive) {
    bindInput(
      state,
      { inputElement, maxInputLength, onComplete, signal: ownSignal },

      { ...view, ...commands },
      renderer
    );
  }
  function dispose() {
    if (state.disposed) {
      return;
    }
    state.disposed = true;

    listeners.abort();

    view.dispose();

    state.transcript.length = 0;
    state.commands.length = 0;
    state.input = '';
    if (inputElement) {
      inputElement.value = '';
    }
    if (outputElement) {
      outputElement.textContent = '';
    }
    if (state.reader) {
      state.reader = undefined;
      onModeChange('terminal');
    }
    renderer.dispose();
  }

  signal?.addEventListener('abort', dispose, { signal: ownSignal, once: true });

  view.resize();
  view.draw();
  return terminalApi(state, view, commands, { dispose, inputElement, maxInputLength });
}

function mountRenderer({
  root,
  canvas,

  fontSize = 14,
  lineHeight = 21,
  fontFamily = 'Consolas, "SFMono-Regular", "Liberation Mono", monospace',
  padding = { x: 24, y: 22 },
  colors = {},
  reducedMotion = false,
}) {
  return createTerminalRenderer(root ?? canvas, {
    fontSize,
    lineHeight,
    reducedMotion,
    fontFamily,
    padding,
    colors: { ...defaultColors, ...colors },
  });
}

function createState({ lines = [], prompt = '~ $ ' }) {
  return {
    disposed: false,
    focused: false,
    input: '',
    commands: [],
    transcript: [...lines].map(String),
    scroll: 0,
    maxScroll: 0,
    busy: false,
    historyIndex: 0,
    currentPrompt: prompt,
    reader: undefined,
  };
}

function terminalApi(state, view, commands, { dispose, inputElement, maxInputLength }) {
  const { setFocused, resize, scheduleResize, draw } = view;
  const { run, append } = commands;
  return {
    dispose,
    setFocused,
    write(lines) {
      if (state.disposed) {
        return;
      }
      append(Array.isArray(lines) ? lines : [lines]);
      state.scroll = 0;
      draw();
    },
    resize,
    scheduleResize,
    run,
    setInput(value) {
      if (state.disposed || state.busy || state.reader) {
        return false;
      }
      state.input = String(value)
        .replace(/[\r\n]+/gu, ' ')
        .slice(0, maxInputLength);
      if (inputElement) {
        inputElement.value = state.input;
      }
      state.scroll = 0;

      setFocused(true);
      draw();
      return true;
    },
    setPrompt(value) {
      if (state.disposed) {
        return;
      }
      state.currentPrompt = String(value);
      draw();
    },
  };
}

function inactiveTerminal() {
  return {
    dispose() {},
    setFocused() {},
    write() {},
    resize() {},
    scheduleResize() {},
    setPrompt() {},
    setInput() {
      return false;
    },
    async run() {},
  };
}

function commandRunner(
  state,
  { inputElement, outputElement, labels, onCommand, onModeChange, maxInputLength, maxHistory },
  draw
) {
  const inputLabel = inputElement?.getAttribute('aria-label');
  function closeReader() {
    state.reader = undefined;
    state.input = '';
    if (inputElement) {
      inputElement.value = '';
      inputElement.setAttribute('aria-label', inputLabel || '');
    }

    syncOutput(state, outputElement);
    onModeChange('terminal');
    draw();
  }
  function append(next) {
    state.transcript = boundedLines(state.transcript, next);

    syncOutput(state, outputElement);
  }

  async function run(command) {
    if (state.disposed || state.busy) {
      return;
    }
    command = String(command).slice(0, maxInputLength);
    if (state.reader) {
      if (state.reader.execute(command).exit) {
        closeReader();
      }
      state.input = '';
      if (inputElement) {
        inputElement.value = '';
      }
      draw();
      return;
    }
    append([state.currentPrompt + command]);
    if (command.trim()) {
      state.commands.push(command);
      state.commands = state.commands.slice(-maxHistory);
    }
    state.historyIndex = state.commands.length;
    state.input = '';
    if (inputElement) {
      inputElement.value = '';
    }
    state.scroll = 0;
    state.busy = true;
    draw();
    try {
      const result = await onCommand?.(command);
      if (state.disposed) {
        return;
      }

      applyResult(state, result, {
        append,
        inputElement,
        inputLabel,
        outputElement,
        labels,
        onModeChange,
      });
    } catch {
      if (!state.disposed) {
        append([labels.failed || 'Command failed.']);
      }
    } finally {
      state.busy = false;
      draw();
    }
  }

  return { append, run, closeReader };
}

function syncOutput(state, outputElement) {
  if (outputElement) {
    outputElement.textContent = state.transcript.slice(-20).join('\n').slice(-4096);
  }
}

function applyResult(
  state,
  result,
  { append, inputElement, inputLabel, outputElement, labels, onModeChange }
) {
  if (result?.clear) {
    state.transcript = [];
    if (outputElement) {
      outputElement.textContent = '';
    }
  }
  if (result?.lines) {
    append(result.lines);
  }
  if (result?.prompt) {
    state.currentPrompt = result.prompt;
  }
  if (result?.reader) {
    state.reader = createTerminalReader(result.reader, labels);
    if (inputElement) {
      inputElement.setAttribute('aria-label', labels.readerCommand || inputLabel || '');
    }
    if (outputElement) {
      outputElement.textContent = `${state.reader.title}\n${result.reader.content.slice(0, 4096)}\n${state.reader.hint}`;
    }
    onModeChange('reader');
  }
}

function boundedLines(transcript, next) {
  transcript = [...transcript, ...next.map(String)].slice(-500);
  let remaining = 65536;
  const bounded = [];
  for (const line of transcript.reverse()) {
    if (remaining <= 0) {
      break;
    }
    const value = line.slice(0, Math.min(4096, remaining));
    bounded.push(value);
    remaining -= value.length || 1;
  }
  return bounded.reverse();
}
