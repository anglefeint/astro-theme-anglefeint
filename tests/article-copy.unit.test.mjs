import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { initSectionLinks } from '../packages/theme/src/scripts/blogpost/section-links.js';
import { initCodeCopy } from '../packages/theme/src/scripts/blogpost/code-copy.js';

const labels = JSON.stringify({ copy: 'Copy', copied: 'Copied', failed: 'Failed' });

test('section links offer a selectable canonical URL after failure and clear feedback after retry', async (t) => {
  const f = nativeEnvironment(t);
  const root = f.node('article');
  const heading = f.node('h2');
  root.dataset.sectionLinks = labels;
  heading.id = 'overview';
  heading.textContent = 'Overview';
  root.append(heading);
  heading.after = (node) => root.append(node);
  f.document.querySelector = () => ({ href: 'https://example.test/post/' });
  f.document.querySelectorAll = () => [root];
  root.querySelectorAll = () => [heading];
  const create = f.document.createElement;
  let selected;
  f.document.createElement = (tag) => {
    const node = create(tag);
    if (tag === 'input') {
      node.select = () => {
        selected = node.value;
      };
    }
    return node;
  };
  const write = t.mock.fn(async () => {});
  write.mock.mockImplementationOnce(async () => {
    throw new Error('denied');
  });
  mockClipboard(t, write);
  const dispose = initSectionLinks();
  const link = heading.querySelector('a');
  const status = heading.querySelector('.ai-section-status');
  assert.equal(link.href, 'https://example.test/post/#overview');
  assert.ok(f.event(link, 'click').defaultPrevented);
  await Promise.resolve();
  assert.equal(status.textContent, 'Failed');
  assert.equal(selected, link.href);
  assert.equal(f.document.activeElement.value, link.href);
  f.event(link, 'click');
  await Promise.resolve();
  assert.equal(root.children[1].querySelector('input'), null);
  assert.equal(status.textContent, 'Copied');
  f.timer(2000);
  assert.equal(status.textContent, '');
  dispose();
  assert.equal(heading.children.length, 0);
  assert.equal(root.children.length, 1);
});

test('code copy ignores duplicate clicks and a late clipboard result after disposal', async (t) => {
  const f = nativeEnvironment(t);
  const root = f.node('article');
  const pre = f.node('pre');
  const code = f.node('code');
  code.textContent = 'const answer = 42;';
  code.parentElement = pre;
  pre.parentElement = root;
  root.dataset.codeCopy = labels;
  root.querySelectorAll = () => [code];
  f.document.querySelectorAll = () => [root];
  let restored;
  pre.before = (wrapper) => {
    root.append(wrapper);
    wrapper.before = (node) => {
      restored = node;
    };
  };
  const pending = Promise.withResolvers();
  const write = t.mock.fn(() => pending.promise);
  mockClipboard(t, write);
  const dispose = initCodeCopy();
  const [, button, status] = root.children[0].children;
  f.event(button, 'click');
  f.event(button, 'click');
  assert.equal(write.mock.callCount(), 1);
  assert.equal(write.mock.calls[0].arguments[0], code.textContent);
  dispose();
  pending.resolve();
  await pending.promise;
  assert.equal(restored, pre);
  assert.equal(root.children.length, 0);
  assert.equal(status.textContent, '');
  assert.equal(f.timers.size, 0);
});

function mockClipboard(t, writeText) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { clipboard: { writeText } },
  });
  t.after(() => {
    if (original) {
      Object.defineProperty(globalThis, 'navigator', original);
    } else {
      delete globalThis.navigator;
    }
  });
}
