import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment, DomNode } from './fixtures/native-dom.mjs';
import { createTerminalRenderer } from '../packages/theme/src/scripts/terminal/renderer.js';

test('input updates reuse one measurement, skip unchanged writes and remeasure wrapping on each draw', (t) => {
  const { history, text, cursor, heading, footer, view } = mountTerminal(t);
  let reads = 0,
    rebuilds = 0,
    textWrites = 0,
    hiddenWrites = 0,
    scrollWrites = 0,
    top = 0,
    viewport = 126;
  Object.defineProperty(history, 'scrollHeight', {
    get() {
      reads++;
      return 504;
    },
  });
  Object.defineProperty(history, 'clientHeight', {
    get() {
      reads++;
      return viewport;
    },
  });
  Object.defineProperty(history, 'scrollTop', {
    get() {
      return top;
    },
    set(value) {
      scrollWrites++;
      top = value;
    },
  });
  const replace = history.replaceChildren.bind(history);
  history.replaceChildren = (...args) => {
    rebuilds++;
    replace(...args);
  };
  const descriptor = Object.getOwnPropertyDescriptor(DomNode.prototype, 'textContent');
  Object.defineProperty(text, 'textContent', {
    get() {
      return descriptor.get.call(this);
    },
    set(value) {
      textWrites++;
      descriptor.set.call(this, value);
    },
  });
  for (const node of [heading, footer, cursor]) {
    let hidden = node.hidden;
    Object.defineProperty(node, 'hidden', {
      get() {
        return hidden;
      },
      set(value) {
        hiddenWrites++;
        hidden = value;
      },
    });
  }
  const state = { lines: ['one', 'two'], prompt: '$ ', input: '', cursor: true };
  view.draw(state);
  const first = { textWrites, hiddenWrites, scrollWrites };
  for (let i = 0; i < 10; i++) {
    assert.equal(view.draw(state), 18);
  }
  assert.deepEqual({ textWrites, hiddenWrites, scrollWrites }, first);
  assert.equal(reads, 22, 'one height and viewport read per update');
  assert.equal(rebuilds, 1);
  viewport = 105;
  state.input = 'wrapped input';
  assert.equal(view.draw(state), 19);
  assert.equal(textWrites, first.textWrites + 1);
  assert.equal(history.scrollTop, 399);
  assert.equal(rebuilds, 1, 'input never rebuilds transcript nodes');
  state.lines = [...state.lines, 'three'];
  view.draw(state);
  assert.equal(rebuilds, 2);
});

function mountTerminal(t) {
  const f = nativeEnvironment(t),
    root = f.node('div');
  const view = createTerminalRenderer(root, {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'monospace',
    padding: { x: 24, y: 22 },
    colors: { text: '#aaa' },
    reducedMotion: false,
  });
  f.cleanup.push(view.dispose);
  const history = root.querySelector('.terminal-output__history'),
    text = root.querySelector('.terminal-output__input');
  const cursor = root.querySelector('.terminal-output__cursor'),
    heading = root.querySelector('.terminal-output__heading'),
    footer = root.querySelector('.terminal-output__footer');
  return { history, text, cursor, heading, footer, view };
}
