export function bindInput(
  state,
  { inputElement, maxInputLength, onComplete, signal },
  { draw, syncWheel, closeReader, run },
  renderer
) {
  const options = { signal };

  bindNativeInput(state, inputElement, { draw, syncWheel, maxInputLength }, options);
  document.addEventListener('paste', (event) => paste(event, state, maxInputLength, draw), options);

  document.addEventListener('keydown', onKey, options);
  async function onKey(event) {
    if (!state.focused || ignoreKey(event, inputElement)) {
      return;
    }
    if (state.busy) {
      if (event.target === inputElement) {
        event.preventDefault();
      }
      return;
    }

    if (state.reader && navigateReader(event, state, renderer, { closeReader, draw })) {
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      void run(state.input);
      return;
    }

    if (nativeEditing(event, inputElement)) {
      return;
    }
    if (event.key === 'Tab' && onComplete) {
      event.preventDefault();
      const original = state.input;
      let completed = onComplete(state.input);
      if (typeof completed !== 'string') {
        completed = await completed;
      }

      if (completionExpired(state, original)) {
        return;
      }
      state.input = completed.slice(0, maxInputLength);
    } else if (!editKey(event.key, state, maxInputLength)) {
      return;
    }
    event.preventDefault();
    if (inputElement) {
      inputElement.value = state.input;
    }

    state.scroll = 0;
    draw();
  }
}

function completionExpired(state, original) {
  return state.disposed || state.busy || !state.focused || state.input !== original;
}

function bindNativeInput(state, inputElement, { draw, syncWheel, maxInputLength }, options) {
  inputElement?.addEventListener(
    'focus',
    () => {
      state.focused = true;
      draw();
    },
    options
  );
  inputElement?.addEventListener(
    'blur',
    () => {
      state.focused = false;
      syncWheel();
    },
    options
  );
  inputElement?.addEventListener(
    'input',
    () => {
      if (state.busy) {
        inputElement.value = '';
        return;
      }
      state.input = inputElement.value.replace(/[\r\n]+/gu, ' ').slice(0, maxInputLength);
      if (inputElement.value !== state.input) {
        inputElement.value = state.input;
      }
      state.scroll = 0;

      draw();
    },
    options
  );
}

function ignoreKey(event, inputElement) {
  return (
    event.defaultPrevented ||
    event.isComposing ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    (event.target !== inputElement &&
      event.target instanceof Element &&
      event.target.closest(
        'input, textarea, select, button, a, [contenteditable], [role="dialog"]'
      ))
  );
}

function nativeEditing(event, inputElement) {
  return (
    event.target === inputElement &&
    (event.key.length === 1 ||
      ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
  );
}

function navigateReader(event, state, renderer, { closeReader, draw }) {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeReader();
    return true;
  }
  const amount = readerMovement(event.key, state.input, renderer, state.maxScroll);
  if (amount === undefined) {
    return false;
  }
  event.preventDefault();
  state.reader.move(amount, state.maxScroll);
  draw();
  return true;
}

function readerMovement(key, input, renderer, maxScroll) {
  if (key === 'PageUp') {
    return -renderer.pageSize;
  }
  if (key === 'PageDown') {
    return renderer.pageSize;
  }
  if (input) {
    return;
  }
  switch (key) {
    case 'ArrowUp':
    case 'k':
      return -1;
    case 'ArrowDown':
    case 'j':
      return 1;
    case 'Home':
      return -maxScroll;
    case 'End':
      return maxScroll;
  }
}

function editKey(key, state, maxInputLength) {
  if (key === 'Backspace') {
    state.input = Array.from(state.input).slice(0, -1).join('');
  } else if (key === 'ArrowUp') {
    state.historyIndex = Math.max(0, state.historyIndex - 1);
    state.input = state.commands[state.historyIndex] || '';
  } else if (key === 'ArrowDown') {
    state.historyIndex = Math.min(state.commands.length, state.historyIndex + 1);
    state.input = state.commands[state.historyIndex] || '';
  } else if (key.length === 1 && state.input.length < maxInputLength) {
    state.input += key;
  } else {
    return false;
  }

  return true;
}

function paste(event, state, maxInputLength, draw) {
  if (
    !state.focused ||
    state.busy ||
    (event.target instanceof Element &&
      event.target.closest('input,textarea,[contenteditable],[role="dialog"]'))
  ) {
    return;
  }
  const text = event.clipboardData?.getData('text/plain');
  if (!text) {
    return;
  }
  event.preventDefault();
  state.input = (state.input + text.replace(/[\r\n]+/gu, ' ')).slice(0, maxInputLength);
  state.scroll = 0;
  draw();
}
