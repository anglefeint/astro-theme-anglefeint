import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { createTerminal } from '../packages/theme/src/scripts/terminal/controller.js';
import { mountFunctionKeys } from '../packages/theme/src/scripts/data-terminal/function-keys.js';

test('function keys operate the native terminal, prefill search, respect reader mode and dispose', async (t) => {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    bar = f.node('footer'),
    input = f.node('textarea'),
    output = f.node('pre'),
    surface = f.node('div');
  const abort = new globalThis.AbortController(),
    commands = [];
  root.querySelector = (selector) => (selector === '[data-function-keys]' ? bar : null);
  const terminal = createTerminal({
    root: surface,
    inputElement: input,
    outputElement: output,
    onCommand: async (command) => {
      commands.push(command);
      return { lines: [] };
    },
  });
  f.cleanup.push(() => {
    abort.abort();
    terminal.dispose();
  });
  mountFunctionKeys({ root, terminal, signal: abort.signal });
  assert.equal(bar.hidden, false);
  f.event(f.document, 'keydown', { key: 'F3' });
  assert.equal(input.value, 'search ');
  assert.equal(f.document.activeElement, input);
  assert.deepEqual(commands, []);
  f.event(f.document, 'keydown', { key: 'F2' });
  await Promise.resolve();
  assert.deepEqual(commands, ['files']);
  f.event(f.document, 'keydown', { key: 'F1' });
  await Promise.resolve();
  assert.deepEqual(commands, ['files', 'help']);
  root.setAttribute('data-terminal-reading', '');
  f.event(f.document, 'keydown', { key: 'F4' });
  await Promise.resolve();
  assert.equal(commands.length, 2);
  root.removeAttribute('data-terminal-reading');
  const button = f.node('button');
  button.dataset.consoleAction = 'random';
  button.closest = (selector) => (selector === '[data-console-action]' ? button : null);
  const click = new globalThis.Event('click');
  Object.defineProperty(click, 'target', { value: button });
  bar.dispatchEvent(click);
  await Promise.resolve();
  assert.deepEqual(commands, ['files', 'help', 'random']);
  f.event(f.document, 'keydown', { key: 'F5' });
  await Promise.resolve();
  assert.equal(commands.at(-1), 'graph');
  assert.equal(terminal.setInput('hello\nworld'), true);
  assert.equal(input.value, 'hello world');
  terminal.setInput('x'.repeat(600));
  assert.equal(input.value.length, 512);
  abort.abort();
  f.event(f.document, 'keydown', { key: 'F1' });
  await Promise.resolve();
  assert.equal(commands.length, 4);
  terminal.dispose();
  assert.equal(terminal.setInput('search '), false);
});

test('disabled search leaves F3 to the browser', (t) => {
  const f = nativeEnvironment(t);
  const root = f.node('main');
  const bar = f.node('footer');
  root.querySelector = () => bar;
  const abort = new globalThis.AbortController();
  f.cleanup.push(() => abort.abort());
  const calls = [];
  mountFunctionKeys({
    root,
    terminal: { setInput: (value) => calls.push(value) },
    signal: abort.signal,
    searchEnabled: false,
  });
  f.event(f.document, 'keydown', { key: 'F3' });
  assert.deepEqual(calls, []);
});
