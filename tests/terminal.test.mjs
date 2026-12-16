import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { createTerminal } from '../packages/theme/src/scripts/terminal/controller.js';

function key(f, value, extra = {}) {
  return f.event(f.document, 'keydown', { key: value, ...extra });
}

test('native terminal preserves independent input, limits, history and completion without acquiring Canvas', async (t) => {
  const f = nativeEnvironment(t),
    first = f.node('div'),
    second = f.node('div'),
    calls = [];
  first.getContext = () => assert.fail('DOM terminal must not acquire Canvas');
  const a = createTerminal({
    root: first,
    lines: ['alpha'],
    maxInputLength: 2,
    onComplete: () => 'ls',
    onCommand: async (command) => {
      calls.push(command);
      return { lines: ['result'] };
    },
  });
  const b = createTerminal({ root: second, lines: ['beta'], reducedMotion: true });
  f.cleanup.push(a.dispose, b.dispose);
  assert.ok(first.textContent.includes('alpha'));
  assert.ok(!first.textContent.includes('beta'));
  a.setFocused(true);
  key(f, 'a');
  key(f, 'b');
  key(f, 'c');
  assert.equal(first.querySelector('.terminal-output__input').textContent, '~ $ ab');
  key(f, 'Enter');
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(calls, ['ab']);
  assert.ok(first.textContent.includes('result'));
  key(f, 'ArrowUp');
  assert.equal(first.querySelector('.terminal-output__input').textContent, '~ $ ab');
  key(f, 'Tab');
  assert.equal(first.querySelector('.terminal-output__input').textContent, '~ $ ls');
  assert.equal(second.querySelector('.terminal-output__input').textContent, '~ $ ');
  assert.equal(f.timers.size, 0, 'cursor uses CSS, never a JS blink timer');
});

test('native reader keeps document navigation, scrolling, q exit and safe text rendering', async (t) => {
  const f = nativeEnvironment(t),
    root = f.node('div');
  const terminal = createTerminal({
    root,
    onCommand: async () => ({
      reader: { title: 'Read', path: '/a', content: '<script>literal</script>\nsecond' },
    }),
  });
  f.cleanup.push(terminal.dispose);
  terminal.setFocused(true);
  await terminal.run('cat /a');
  const history = root.querySelector('.terminal-output__history');
  assert.equal(history.textContent, '<script>literal</script>\nsecond');
  assert.equal(history.children.length, 1);
  assert.equal(history.children[0].textContent, '<script>literal</script>\nsecond');
  key(f, 'PageDown');
  assert.ok(history.scrollTop > 0);
  history.scrollTop = 42;
  f.event(history, 'scroll');
  key(f, 'ArrowDown');
  assert.equal(history.scrollTop, 63);
  key(f, 'q');
  key(f, 'Enter');
  await Promise.resolve();
  assert.ok(!root.classList.contains('terminal-output--reading'));
  assert.ok(root.textContent.includes('~ $ '));
});

test('reader footer counts content rather than viewport whitespace and updates on resize', async (t) => {
  const f = nativeEnvironment(t),
    root = f.node('div');
  const terminal = createTerminal({
    root,
    onCommand: async () => ({
      reader: { title: 'Read', path: '/a', content: 'first\nsecond' },
    }),
  });
  f.cleanup.push(terminal.dispose);
  await terminal.run('vi /a');
  const history = root.querySelector('.terminal-output__history');
  const content = root.querySelector('.terminal-output__reader-text');
  const footer = root.querySelector('.terminal-output__footer');
  content.scrollHeight = 42;
  history.clientHeight = 126;
  history.scrollHeight = 126;
  terminal.resize();
  assert.ok(footer.textContent.startsWith('1–2 / 2'));
  history.scrollHeight = 504;
  content.scrollHeight = 504;
  history.scrollTop = 210;
  f.event(history, 'scroll');
  assert.ok(footer.textContent.startsWith('11–16 / 24'));
  history.clientHeight = 252;
  terminal.resize();
  assert.ok(footer.textContent.startsWith('11–22 / 24'));
  history.clientHeight = history.scrollHeight;
  terminal.resize();
  assert.equal(history.scrollTop, 0);
  assert.ok(footer.textContent.startsWith('1–24 / 24'));
});

test('terminal resource teardown aborts pending work, listeners and native cursor state', (t) => {
  const f = nativeEnvironment(t),
    root = f.node('div'),
    abort = new globalThis.AbortController();
  const terminal = createTerminal({ root, signal: abort.signal });
  f.cleanup.push(terminal.dispose);
  f.document.hidden = true;
  f.event(f.document, 'visibilitychange');
  assert.ok(root.hasAttribute('data-terminal-paused'));
  terminal.scheduleResize({ y: 40 });
  terminal.scheduleResize({ y: 50 });
  assert.equal(f.frames.size, 1);
  f.flush();
  assert.equal(root.style.padding, '50px 24px 12px');
  terminal.scheduleResize();
  abort.abort();
  assert.equal(f.frames.size, 0);
  assert.equal(root.children.length, 0);
  key(f, 'x');
  assert.equal(root.children.length, 0);
  assert.ok(f.observers.every((o) => o.disconnected));
});

test('existing Canvas hosts mount an adjacent native view and restore on disposal', (t) => {
  const f = nativeEnvironment(t),
    parent = f.node('div'),
    canvas = f.node('canvas');
  parent.append(canvas);
  canvas.getContext = () => assert.fail('legacy canvas remains only a mounting anchor');
  const terminal = createTerminal({ canvas, lines: ['legacy'] });
  f.cleanup.push(terminal.dispose);
  assert.ok(canvas.hidden);
  assert.ok(parent.querySelector('.terminal-output').textContent.includes('legacy'));
  terminal.dispose();
  assert.equal(canvas.hidden, false);
  assert.equal(parent.children.length, 1);
});

test('invalid and aborted terminal hosts remain harmless', (t) => {
  const f = nativeEnvironment(t),
    abort = new globalThis.AbortController();
  abort.abort();
  const missing = createTerminal({ root: null });
  missing.resize();
  missing.dispose();
  const root = f.node('div');
  createTerminal({ root, signal: abort.signal }).dispose();
  assert.equal(root.children.length, 0);
});

test('wheel interception exists only for focused, scrollable transcript mode and tears down on state changes', async (t) => {
  const f = nativeEnvironment(t),
    root = f.node('div'),
    input = f.node('textarea');
  const active = new Set();
  const add = f.document.addEventListener.bind(f.document),
    remove = f.document.removeEventListener.bind(f.document);
  f.document.addEventListener = (type, fn, options) => {
    if (type === 'wheel') {
      assert.equal(options.passive, false);
      active.add(fn);
    }
    return add(type, fn, options);
  };
  f.document.removeEventListener = (type, fn, options) => {
    if (type === 'wheel') {
      active.delete(fn);
    }
    return remove(type, fn, options);
  };
  let accept = true;
  const terminal = createTerminal({
    root,
    inputElement: input,
    acceptsWheel: () => accept,
    onCommand: async () => ({ reader: { title: 'Read', path: '/a', content: 'a\nb' } }),
  });
  f.cleanup.push(terminal.dispose);
  assert.equal(active.size, 0);
  terminal.setFocused(true);
  terminal.setFocused(true);
  assert.equal(active.size, 1);
  assert.equal(f.event(f.document, 'wheel', { deltaY: 1 }).defaultPrevented, true);
  assert.equal(f.event(f.document, 'wheel', { deltaY: 1, ctrlKey: true }).defaultPrevented, false);
  accept = false;
  assert.equal(f.event(f.document, 'wheel', { deltaY: 1 }).defaultPrevented, false);
  accept = true;
  const history = root.querySelector('.terminal-output__history');
  history.scrollHeight = history.clientHeight;
  terminal.resize();
  assert.equal(active.size, 0);
  history.scrollHeight = 504;
  terminal.resize();
  assert.equal(active.size, 1);
  f.event(input, 'blur');
  assert.equal(active.size, 0);
  f.event(input, 'focus');
  assert.equal(active.size, 1);
  await terminal.run('vi /a');
  assert.equal(active.size, 0);
  assert.equal(f.event(f.document, 'wheel', { deltaY: 1 }).defaultPrevented, false);
  key(f, 'Escape');
  assert.equal(active.size, 1);
  f.document.hidden = true;
  f.event(f.document, 'visibilitychange');
  assert.equal(active.size, 0);
  f.document.hidden = false;
  f.event(f.document, 'visibilitychange');
  assert.equal(active.size, 1);
  terminal.setFocused(false);
  assert.equal(active.size, 0);
  terminal.setFocused(true);
  terminal.dispose();
  assert.equal(active.size, 0);
});

test('late completion cannot replace newer input or revive a disposed terminal', async (t) => {
  const f = nativeEnvironment(t);
  const root = f.node('div');
  const pending = [];
  const terminal = createTerminal({
    root,
    onComplete() {
      return new Promise((resolve) => pending.push(resolve));
    },
  });
  f.cleanup.push(terminal.dispose);
  terminal.setInput('a');
  key(f, 'Tab');
  key(f, 'b');
  pending.shift()('old');
  await Promise.resolve();
  assert.equal(root.querySelector('.terminal-output__input').textContent, '~ $ ab');
  key(f, 'Tab');
  terminal.dispose();
  pending.shift()('stale');
  await Promise.resolve();
  assert.equal(root.children.length, 0);
});
