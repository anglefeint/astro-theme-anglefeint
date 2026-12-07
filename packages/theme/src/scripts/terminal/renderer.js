// Browser-owned wrapping and scrolling; this view knows no commands or routes.
export function createTerminalRenderer(
  host,
  { fontSize, lineHeight, fontFamily, padding, colors, reducedMotion }
) {
  if (!host?.ownerDocument || !host.replaceChildren) return;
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
  const make = (name, className) => {
    const node = doc.createElement(name);
    node.className = className;
    return node;
  };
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
  let inset = {},
    previousLines,
    previousReader;
  const resetPadding = (next) => {
    const value = { ...inset, ...next };
    const changed = value.x !== inset.x || value.y !== inset.y;
    inset = value;
    if (changed) root.style.padding = `${inset.y}px ${inset.x}px 12px`;
    return changed;
  };
  resetPadding(padding);
  const maximum = () =>
    Math.max(0, Math.ceil((history.scrollHeight - history.clientHeight) / lineHeight));
  const updateFooter = (reader) => {
    const total = Math.max(reader.lines.length, Math.ceil(readerText.scrollHeight / lineHeight));
    const first = Math.min(total, Math.floor(reader.top) + 1);
    const last = Math.min(
      total,
      Math.floor(reader.top) + Math.max(1, Math.floor(history.clientHeight / lineHeight))
    );
    const value = `${first}–${last} / ${total}\n${reader.status || reader.hint}`;
    if (footer.textContent !== value) footer.textContent = value;
  };
  const events = new AbortController();
  history.addEventListener(
    'scroll',
    () => {
      if (previousReader) {
        previousReader.top = history.scrollTop / lineHeight;
        updateFooter(previousReader);
      }
    },
    { signal: events.signal }
  );
  return {
    root,
    get maxScroll() {
      return maximum();
    },
    get pageSize() {
      return Math.max(1, Math.floor(history.clientHeight / lineHeight));
    },
    resize(nextPadding) {
      resetPadding(nextPadding);
      if (previousReader) {
        previousReader.top = Math.min(previousReader.top, maximum());
        history.scrollTop = previousReader.top * lineHeight;
        updateFooter(previousReader);
      }
      // Layout is native; no backing storage, DPR reset or pixel cache to rebuild.
      return false;
    },
    draw({ lines, prompt, input, cursor: active, scroll = 0, reader }) {
      root.classList.toggle('terminal-output--reading', Boolean(reader));
      heading.hidden = footer.hidden = !reader;
      text.textContent = reader ? input : prompt + input;
      cursor.hidden = !active;
      if (reader) {
        if (previousReader !== reader) {
          readerText.textContent = reader.lines.join('\n');
          history.replaceChildren(readerText);
          previousLines = undefined;
        }
        heading.textContent = `${reader.title}\n${reader.path}`;
        updateFooter(reader);
        history.scrollTop = reader.top * lineHeight;
      } else {
        if (previousReader) readerText.textContent = '';
        if (previousLines !== lines || previousReader) {
          history.replaceChildren(
            ...lines.map((line) => {
              const row = make('div', 'terminal-output__line');
              row.textContent = line || '\u00a0';
              row.style.color = /^(~|\/).*\$ /u.test(line)
                ? colors.command
                : line.startsWith('>>')
                  ? colors.message
                  : /^(total|drwx|-rw)/u.test(line)
                    ? colors.listing || colors.text
                    : colors.text;
              return row;
            })
          );
          previousLines = lines;
        }
        history.scrollTop = Math.max(
          0,
          history.scrollHeight - history.clientHeight - scroll * lineHeight
        );
      }
      previousReader = reader;
      return maximum();
    },
    dispose() {
      events.abort();
      previousLines = previousReader = undefined;
      readerText.textContent = '';
      root.replaceChildren();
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
          if (value === null) root.removeAttribute(name);
          else root.setAttribute(name, value);
        }
      }
    },
  };
}
