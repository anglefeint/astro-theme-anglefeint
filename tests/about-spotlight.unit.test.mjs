import test from 'node:test';
import assert from 'node:assert/strict';
import { mountSpotlightToggle } from '../packages/theme/src/scripts/about/spotlight.js';

test('searchlights allocate only on demand, cancel on close and reset on disposal', () => {
  let clones = 0,
    cancelled = 0;
  const children = new Set();
  class Events {
    handlers = new Map();
    addEventListener(name, fn) {
      this.handlers.set(name, fn);
    }
    removeEventListener(name, fn) {
      if (this.handlers.get(name) === fn) this.handlers.delete(name);
    }
    emit(name) {
      this.handlers.get(name)?.();
    }
  }
  const button = new Events();
  const attributes = new Map();
  button.setAttribute = (name, value) => attributes.set(name, value);
  const doc = new Events();
  doc.hidden = false;
  const host = {
    append(node) {
      children.add(node);
    },
  };
  const template = {
    content: {
      firstElementChild: {
        cloneNode() {
          clones++;
          const node = {
            paused: false,
            toggleAttribute(name, value) {
              assert.equal(name, 'data-spotlight-paused');
              this.paused = value;
            },
            getAnimations() {
              return [
                {
                  cancel() {
                    cancelled++;
                  },
                },
              ];
            },
            remove() {
              children.delete(node);
            },
          };
          return node;
        },
      },
    },
  };
  const dispose = mountSpotlightToggle({ button, template, host, document: doc });
  assert.equal(clones, 0);
  assert.equal(children.size, 0);
  assert.equal(doc.handlers.size, 0);
  assert.equal(attributes.get('aria-pressed'), 'false');
  assert.equal(button.hidden, false);
  button.emit('click');
  assert.equal(clones, 1);
  assert.equal(attributes.get('aria-pressed'), 'true');
  doc.hidden = true;
  doc.emit('visibilitychange');
  assert.equal([...children][0].paused, true);
  button.emit('click');
  assert.equal(children.size, 0);
  assert.equal(cancelled, 1);
  assert.equal(doc.handlers.size, 0);
  button.emit('click');
  assert.equal(clones, 2);
  dispose();
  dispose();
  assert.equal(children.size, 0);
  assert.equal(cancelled, 2);
  assert.equal(doc.handlers.size, 0);
  assert.equal(button.handlers.size, 0);
  assert.equal(button.hidden, true);
  assert.equal(attributes.get('aria-pressed'), 'false');
});
