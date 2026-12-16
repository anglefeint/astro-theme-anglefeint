import test from 'node:test';
import assert from 'node:assert/strict';
import { URL } from 'node:url';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { createShareMenu } from '../packages/theme/src/scripts/share-menu.js';
import { decorateFragmentShareMenu } from '../packages/theme/src/scripts/fragments/share-menu.js';

const labels = {
  share: 'Share',
  shareX: 'Share on X',
  shareTelegram: 'Telegram',
  shareEmail: 'Email',
  newTab: 'new tab',
};
const data = { title: '<em>Literal title</em>', url: 'https://example.org/fragments/one/' };
function setup(t) {
  const f = nativeEnvironment(t),
    create = f.document.createElement;
  f.document.createElement = (tag) => {
    const node = create(tag);
    node.contains = (target) =>
      node === target || node.children.some((child) => child.contains(target));
    node.getBoundingClientRect = () => ({ width: 240, height: 150 });
    node.isConnected = true;
    return node;
  };
  f.document.body = f.node('body');
  f.document.createElementNS = (_namespace, tag) => f.document.createElement(tag);
  f.window.innerWidth = 390;
  f.window.innerHeight = 600;
  f.window.getComputedStyle = () => ({ getPropertyValue: () => '#ffe39a' });
  const button = f.node('button');
  button.getBoundingClientRect = () => ({ top: 550, bottom: 578, left: 352, right: 380 });
  f.document.body.append(button);
  const menu = createShareMenu();
  f.cleanup.push(menu.dispose);
  function event(name, target, extra = {}) {
    const e = new globalThis.Event(name, { cancelable: true });
    Object.defineProperty(e, 'target', { value: target });
    Object.assign(e, extra);
    f.document.dispatchEvent(e);
    return e;
  }
  return { ...f, button, menu, event };
}

test('share menu is lazy, reuses one surface across items and bounds it to the viewport', (t) => {
  const f = setup(t);
  assert.equal(f.document.body.children.length, 1);
  f.menu.open(f.button, data, labels);
  let panel = f.document.body.children[1];
  assert.equal(panel.className, 'link-share-menu');
  assert.equal(panel.getAttribute('role'), 'group');
  assert.equal(f.button.getAttribute('aria-expanded'), 'true');
  assert.equal(panel.children.length, 3);
  assert.equal(panel.children[0].target, '_blank');
  assert.equal(panel.children[0].rel, 'noopener noreferrer');
  assert.equal(panel.children[0].getAttribute('aria-label'), 'Share on X (new tab)');
  assert.equal(panel.children[2].target, undefined);
  assert.equal(f.document.activeElement, panel.children[0]);
  assert.equal(panel.style.left, '140px');
  assert.equal(panel.style.top, '392px');
  const second = f.node('button');
  second.getBoundingClientRect = () => ({ top: 0, bottom: 28, right: 20 });
  f.menu.open(second, { ...data, url: 'https://example.org/other/' }, labels);
  assert.equal(f.document.body.children.length, 2);
  panel = f.document.body.children[1];
  assert.equal(
    new URL(panel.children[0].href).searchParams.get('url'),
    'https://example.org/other/'
  );
  assert.equal(panel.style.left, '8px');
  assert.equal(panel.style.top, '36px');
  assert.equal(f.button.getAttribute('aria-expanded'), null);
  f.menu.open(second, data, labels);
  assert.equal(f.document.body.children.length, 1, 'same trigger toggles closed');
});

test('keyboard, external focus, outside click, resize and scroll close the menu without stale listeners', (t) => {
  const f = setup(t);
  f.menu.open(f.button, data, labels);
  const panel = f.document.body.children[1],
    links = panel.children;
  f.event('keydown', links[0], { key: 'ArrowDown' });
  assert.equal(f.document.activeElement, links[1]);
  f.event('keydown', links[1], { key: 'End' });
  assert.equal(f.document.activeElement, links[2]);
  f.event('keydown', links[2], { key: 'Home' });
  assert.equal(f.document.activeElement, links[0]);
  f.event('keydown', links[0], { key: 'ArrowUp' });
  assert.equal(f.document.activeElement, links[2]);
  assert.equal(f.event('keydown', links[2], { key: 'Escape' }).defaultPrevented, true);
  assert.equal(f.document.activeElement, f.button);
  assert.equal(f.document.body.children.length, 1);
  for (const type of ['click', 'focusin', 'scroll', 'resize']) {
    f.menu.open(f.button, data, labels);
    if (type === 'resize') {
      f.window.dispatchEvent(new globalThis.Event(type));
    } else {
      f.event(type, f.document.body);
    }
    assert.equal(f.document.body.children.length, 1, type);
  }
  f.menu.open(f.button, data, labels);
  f.event('scroll', f.document.body.children[1]);
  assert.equal(f.document.body.children.length, 2, 'internal scrolling remains usable');
  f.menu.dispose();
  f.event('keydown', f.document.body, { key: 'Escape' });
  f.event('click', f.document.body);
  assert.equal(f.document.body.children.length, 1);
  assert.equal(f.button.getAttribute('aria-controls'), null);
  assert.equal(f.timers.size, 0);
  assert.equal(f.frames.size, 0);
});

test('choosing a destination preserves native link navigation before removing the surface', (t) => {
  const f = setup(t);
  f.menu.open(f.button, data, labels);
  const panel = f.document.body.children[1];
  const click = new globalThis.Event('click', { cancelable: true });
  Object.defineProperty(click, 'target', { value: panel.children[0] });
  panel.dispatchEvent(click);
  assert.equal(click.defaultPrevented, false);
  assert.equal(f.document.body.children.length, 2);
  f.timer(0);
  assert.equal(f.document.body.children.length, 1);
  assert.equal(f.document.activeElement, f.button);
  f.menu.open(f.button, data, labels);
  const next = f.document.body.children[1];
  const pending = new globalThis.Event('click');
  Object.defineProperty(pending, 'target', { value: next.children[0] });
  next.dispatchEvent(pending);
  f.menu.dispose();
  assert.equal(f.timers.size, 0, 'leaving the page cancels deferred close');
});

test('menu uses only configured destinations in their configured order', (t) => {
  const f = setup(t);
  f.menu.open(f.button, data, labels, ['email', 'x']);
  const panel = f.document.body.children[1];
  assert.deepEqual(
    panel.children.map((link) => link.textContent),
    ['Email', 'Share on X']
  );
  assert.equal(new URL(panel.children[0].href).protocol, 'mailto:');
});

test('Fragments decoration follows destination identities and leaves the next article menu untouched', (t) => {
  const f = setup(t);
  f.menu.open(f.button, data, labels, ['email', 'telegram', 'x'], decorateFragmentShareMenu);
  const panel = f.document.body.children[1];
  assert.equal(panel.dataset.skin, 'fragments');
  const frame = panel.children.find((node) => node.tagName === 'SVG');
  assert.equal(frame.getAttribute('aria-hidden'), 'true');
  assert.equal(frame.getAttribute('focusable'), 'false');
  const links = panel.querySelectorAll('a');
  assert.equal(links.length, 3);
  for (const [index, link] of links.entries()) {
    assert.equal(link.children[0].tagName, 'SVG');
    assert.equal(link.children[0].getAttribute('aria-hidden'), 'true');
    assert.equal(link.children[0].getAttribute('focusable'), 'false');
    assert.equal(link.children[0].getAttribute('viewBox'), index === 1 ? '0 0 16 16' : '0 0 24 24');
    assert.ok(link.children[0].children[0].getAttribute('d'));
    assert.equal(link.textContent, [labels.shareEmail, labels.shareTelegram, labels.shareX][index]);
  }
  const click = new globalThis.Event('click', { cancelable: true });
  Object.defineProperty(click, 'target', { value: panel.children[0].children[0].children[0] });
  panel.dispatchEvent(click);
  assert.equal(click.defaultPrevented, false);
  f.timer(0);
  assert.equal(
    f.document.body.children.length,
    1,
    'nested icon activation still closes after navigation'
  );
  const article = f.node('button');
  article.getBoundingClientRect = f.button.getBoundingClientRect;
  f.menu.open(article, data, labels);
  const ordinary = f.document.body.children[1];
  assert.equal(ordinary.dataset.skin, undefined);
  assert.ok(
    ordinary.children.every((link) => link.children.length === 0),
    'default article links retain their original markup'
  );
});

test('Fragments centers on the trigger unless a viewport edge intervenes; articles retain end alignment', (t) => {
  const f = setup(t);
  f.window.innerWidth = 1000;
  f.button.getBoundingClientRect = () => ({ top: 100, bottom: 128, left: 400, right: 428 });
  f.menu.open(f.button, data, labels, undefined, decorateFragmentShareMenu);
  let panel = f.document.body.children[1];
  assert.equal(panel.style.left, '294px');
  assert.equal(Number.parseFloat(panel.style.left) + 120, 414, 'panel and trigger centers agree');
  assert.equal(panel.style.top, '136px');
  f.menu.close();
  f.menu.open(f.button, data, labels);
  assert.equal(f.document.body.children[1].style.left, '188px', 'article alignment is unchanged');
  for (const [left, right, expected] of [
    [1, 29, '8px'],
    [960, 988, '752px'],
  ]) {
    f.menu.close();
    f.button.getBoundingClientRect = () => ({ top: 100, bottom: 128, left, right });
    f.menu.open(f.button, data, labels, undefined, decorateFragmentShareMenu);
    panel = f.document.body.children[1];
    assert.equal(panel.style.left, expected);
    assert.ok(Number.isFinite(Number.parseFloat(panel.style.left)));
  }
});
