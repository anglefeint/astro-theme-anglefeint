import assert from 'node:assert/strict';
import test from 'node:test';
import { initFragmentComments } from '../packages/theme/src/scripts/fragment-comments.js';

const { Event, EventTarget } = globalThis;
class Control extends EventTarget {
  dataset = {};
  style = {};
  setAttribute(name, value) {
    this[name] = value;
  }
  click() {
    this.dispatchEvent(new Event('click'));
  }
  showModal() {
    this.open = true;
  }
  close() {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  }
  focus() {
    this.focused = true;
  }
  closest() {
    return { querySelector: () => ({ textContent: ' summary ' }) };
  }
}

function fixture(t) {
  const dialog = new Control();
  const host = new Control();
  const frame = new Control();
  const terms = [];
  frame.contentWindow = {
    postMessage(message) {
      terms.push(message.giscus.setConfig.term);
    },
  };
  host.querySelector = () => frame;
  const config = { textContent: '{"lang":"en"}' };
  const template = { content: { querySelector: () => ({ attributes: [] }) } };
  const nodes = {
    '[data-fragment-widget]': host,
    '[data-fragment-config]': config,
    '[data-giscus-template]': template,
  };
  dialog.querySelector = (key) => (nodes[key] ??= new Control());
  const scripts = [];
  dialog.append = (script) => scripts.push(script);
  const button = new Control();
  const doc = Object.assign(new Control(), {
    body: new Control(),
    querySelector: (key) => (key === '.giscus' ? host : dialog),
    querySelectorAll: () => [button],
    createElement: () => new Control(),
  });
  const win = Object.assign(new Control(), { clearTimeout() {}, setTimeout() {} });
  class Observer {
    observe() {}
    disconnect() {
      this.closed = true;
    }
  }
  const globals = {
    document: doc,
    window: win,
    HTMLDialogElement: Control,
    MutationObserver: Observer,
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    t.after(() => {
      if (previous) {
        Object.defineProperty(globalThis, key, previous);
      } else {
        delete globalThis[key];
      }
    });
    globalThis[key] = value;
  }
  function message(title, origin = 'https://giscus.app') {
    win.dispatchEvent(
      Object.assign(new Event('message'), {
        origin,
        source: frame.contentWindow,
        data: { giscus: { discussion: { title } } },
      })
    );
  }
  return { doc, button, dialog, frame, scripts, terms, message };
}

test('one embed serializes early and late replies, restores focus and detaches on swap', (t) => {
  const { doc, button, dialog, frame, scripts, terms, message } = fixture(t);
  initFragmentComments();
  initFragmentComments();
  button.dataset.fragmentTerm = 'first';
  button.click();
  scripts[0].dispatchEvent(new Event('load'));
  message('first');
  dialog.close();
  assert.equal(button.focused, true);
  button.dataset.fragmentTerm = 'second';
  button.click();
  frame.dispatchEvent(new Event('load'));
  assert.deepEqual(terms, ['second']);
  message('second', 'https://invalid.example');
  message('first');
  assert.equal(dialog.dataset.commentState, 'loading');
  message('second');
  assert.equal(dialog.dataset.commentState, 'ready');
  assert.equal(scripts.length, 1);
  doc.dispatchEvent(new Event('astro:before-swap'));
  button.click();
  assert.equal(dialog.open, false);
  assert.equal(dialog.dataset.ready, undefined);
});

test('swap leaves a later scroll lock alone after the discussion closes', (t) => {
  const { doc, button, dialog } = fixture(t);
  doc.body.style.overflow = 'auto';
  initFragmentComments();
  button.click();
  dialog.close();
  assert.equal(doc.body.style.overflow, 'auto');
  doc.body.style.overflow = 'hidden';
  doc.dispatchEvent(new Event('astro:before-swap'));
  assert.equal(doc.body.style.overflow, 'hidden');
});
