// Browser-owned wrapping and scrolling; this view knows no commands or routes.
export function createTerminalRenderer(host, options) {
  if (!host?.ownerDocument || !host.replaceChildren) {
    return;
  }

  const { lineHeight, colors, padding } = options;
  const { root, restore } = mountHost(host);
  const nodes = createNodes(host.ownerDocument, root);
  styleRoot(root, options);
  const { history, readerText } = nodes;
  const { measure, setScroll, resetPadding, updateFooter } = createViewport(nodes, lineHeight);
  const layout = {
    measure,
    setScroll,
    updateFooter,
    lineHeight,
    colors,
  };
  const cache = {};
  resetPadding(padding);
  const events = new AbortController();
  history.addEventListener(
    'scroll',
    () => {
      if (cache.reader) {
        cache.reader.top = history.scrollTop / lineHeight;
        updateFooter(cache.reader);
      }
    },
    { signal: events.signal }
  );
  return {
    root,
    get maxScroll() {
      return measure().maximum;
    },
    get pageSize() {
      return Math.max(1, Math.floor(history.clientHeight / lineHeight));
    },
    resize(nextPadding) {
      resetPadding(nextPadding);
      if (cache.reader) {
        cache.reader.top = Math.min(cache.reader.top, measure().maximum);
        setScroll(cache.reader.top * lineHeight);
        updateFooter(cache.reader);
      }
      // Layout is native; no backing storage, DPR reset or pixel cache to rebuild.
      return false;
    },

    draw(frame) {
      return drawFrame(nodes, frame, cache, layout);
    },
    dispose() {
      events.abort();

      cache.lines = undefined;
      cache.reader = undefined;
      readerText.textContent = '';
      root.replaceChildren();

      restore();
    },
  };
}

function drawFrame(nodes, frame, cache, { measure, setScroll, updateFooter, lineHeight, colors }) {
  const { root, heading, history, footer, text, cursor, readerText, make } = nodes;
  const { lines, prompt, input, cursor: active, scroll = 0, reader } = frame;
  const reading = Boolean(reader);
  if (root.classList.contains('terminal-output--reading') !== reading) {
    root.classList.toggle('terminal-output--reading', reading);
  }
  setHidden(heading, !reading);
  setHidden(footer, !reading);
  setText(text, reading ? input : prompt + input);
  setHidden(cursor, !active);
  let metrics;
  if (reader) {
    if (cache.reader !== reader) {
      readerText.textContent = reader.lines.join('\n');
      history.replaceChildren(readerText);
      cache.lines = undefined;
    }
    setText(heading, `${reader.title}\n${reader.path}`);
    updateFooter(reader);
    setScroll(reader.top * lineHeight);
    metrics = measure();
  } else {
    if (cache.reader) {
      readerText.textContent = '';
    }
    if (cache.lines !== lines || cache.reader) {
      history.replaceChildren(...lines.map((line) => createRow(make, line, colors)));
      cache.lines = lines;
    }
    metrics = measure();
    setScroll(Math.max(0, metrics.height - metrics.viewport - scroll * lineHeight));
  }
  cache.reader = reader;
  return metrics.maximum;
}

function createRow(make, line, colors) {
  const row = make('div', 'terminal-output__line');
  row.textContent = line || '\u00a0';

  if (/^(~|\/).*\$ /u.test(line)) {
    row.style.color = colors.command;
  } else if (line.startsWith('>>')) {
    row.style.color = colors.message;
  } else if (/^(total|drwx|-rw)/u.test(line)) {
    row.style.color = colors.listing || colors.text;
  } else {
    row.style.color = colors.text;
  }
  return row;
}

function mountHost(host) {
  const doc = host.ownerDocument;
  const previousStyle = host.style.cssText;
  const previousClass = host.className;
  const previousStatic = host.getAttribute('data-terminal-static');
  const previousPaused = host.getAttribute('data-terminal-paused');
  // Existing canvas hosts remain valid mounting points without acquiring a 2D context.
  const legacyCanvas = host.tagName === 'CANVAS';
  const previousHidden = host.hidden;
  const root = legacyCanvas ? doc.createElement('div') : host;
  root.classList.add('terminal-output', 'terminal-backdrop__content');
  if (legacyCanvas) {
    host.insertAdjacentElement('afterend', root);
    host.hidden = true;
  }

  return {
    root,
    restore() {
      if (legacyCanvas) {
        root.remove();
        host.hidden = previousHidden;
      } else {
        root.style.cssText = previousStyle;
        root.className = previousClass;
        for (const [name, value] of [
          ['data-terminal-static', previousStatic],
          ['data-terminal-paused', previousPaused],
        ]) {
          if (value === null) {
            root.removeAttribute(name);
          } else {
            root.setAttribute(name, value);
          }
        }
      }
    },
  };
}

function createNodes(doc, root) {
  function make(name, className) {
    const node = doc.createElement(name);
    node.className = className;
    return node;
  }

  const history = make('div', 'terminal-output__history');
  const readerText = make('div', 'terminal-output__reader-text');
  const command = make('div', 'terminal-output__command');
  const text = make('span', 'terminal-output__input');
  const cursor = make('span', 'terminal-output__cursor');
  cursor.setAttribute('aria-hidden', 'true');
  command.append(text, cursor);
  const heading = make('div', 'terminal-output__heading');
  const footer = make('div', 'terminal-output__footer');
  root.replaceChildren(heading, history, footer, command);

  return { root, history, readerText, heading, footer, text, cursor, make };
}

function styleRoot(root, { fontSize, lineHeight, fontFamily, colors, reducedMotion }) {
  Object.assign(root.style, {
    fontSize: `${fontSize}px`,
    lineHeight: `${lineHeight}px`,
    fontFamily,
    color: colors.text,
    background: colors.background,
  });
  root.style.setProperty('--terminal-cursor', colors.cursor);
  root.style.setProperty('--terminal-command', colors.command);
  root.style.setProperty('--terminal-row-height', `${lineHeight}px`);
  root.toggleAttribute('data-terminal-static', reducedMotion);
}

function createViewport({ root, history, readerText, footer }, lineHeight) {
  let inset = {};
  function resetPadding(next) {
    const value = { ...inset, ...next };
    const changed = value.x !== inset.x || value.y !== inset.y;
    inset = value;
    if (changed) {
      root.style.padding = `${inset.y}px ${inset.x}px 12px`;
    }
    return changed;
  }

  // Measurements are local to this update: wrapping can change with every input.
  function measure() {
    const height = history.scrollHeight,
      viewport = history.clientHeight;
    return { height, viewport, maximum: Math.max(0, Math.ceil((height - viewport) / lineHeight)) };
  }

  function setScroll(value) {
    if (history.scrollTop !== value) {
      history.scrollTop = value;
    }
  }
  function updateFooter(reader) {
    const total = Math.max(reader.lines.length, Math.ceil(readerText.scrollHeight / lineHeight));
    const first = Math.min(total, Math.floor(reader.top) + 1);
    const last = Math.min(
      total,
      Math.floor(reader.top) + Math.max(1, Math.floor(history.clientHeight / lineHeight))
    );
    const value = `${first}–${last} / ${total}\n${reader.status || reader.hint}`;
    setText(footer, value);
  }

  return { measure, setScroll, resetPadding, updateFooter };
}

function setText(node, value) {
  if (node.textContent !== value) {
    node.textContent = value;
  }
}

function setHidden(node, value) {
  if (node.hidden !== value) {
    node.hidden = value;
  }
}
