import test from 'node:test';
import assert from 'node:assert/strict';
import { bindPaginationJump } from '../packages/theme/src/scripts/pagination-jump.js';

function fixture(t, enter = true) {
  const saved = ['window', 'HTMLFormElement', 'HTMLInputElement'].map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  class Input extends globalThis.EventTarget {
    value = '';
  }
  const input = new Input();
  class Form extends globalThis.EventTarget {
    attrs = new Map([
      ['data-blog-root', '/notes/zh/fragments'],
      ['data-total-pages', '4'],
      ['data-enter-to-go', String(enter)],
    ]);
    getAttribute(key) {
      return this.attrs.get(key) ?? null;
    }
    hasAttribute(key) {
      return this.attrs.has(key);
    }
    setAttribute(key, value) {
      this.attrs.set(key, value);
    }
    querySelector() {
      return input;
    }
  }
  const urls = [];
  Object.assign(globalThis, {
    HTMLFormElement: Form,
    HTMLInputElement: Input,
    window: { location: { assign: (href) => urls.push(href) } },
  });
  const form = new Form();
  bindPaginationJump(form);
  t.after(() => {
    for (const [key, descriptor] of saved) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        delete globalThis[key];
      }
    }
  });
  return {
    form,
    input,
    urls,
    submit(value) {
      input.value = value;
      const e = new globalThis.Event('submit', { cancelable: true });
      form.dispatchEvent(e);
      assert.equal(e.defaultPrevented, true);
    },
  };
}

test('neutral pagination preserves base/locale, clamps values and mounts only once', (t) => {
  const f = fixture(t);
  bindPaginationJump(f.form);
  f.submit('2');
  f.submit('99');
  f.submit('0');
  f.submit('');
  f.submit('page 3');
  assert.deepEqual(f.urls, [
    '/notes/zh/fragments/2/',
    '/notes/zh/fragments/4/',
    '/notes/zh/fragments/',
    '/notes/zh/fragments/',
    '/notes/zh/fragments/3/',
  ]);
});

test('explicit Enter suppression is retained without disabling the submit button', (t) => {
  const f = fixture(t, false);
  const e = new globalThis.Event('keydown', { cancelable: true });
  Object.assign(e, { key: 'Enter' });
  f.input.dispatchEvent(e);
  assert.equal(e.defaultPrevented, true);
  f.submit('2');
  assert.equal(f.urls.length, 1);
});
