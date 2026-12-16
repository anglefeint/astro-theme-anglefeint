import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';

const source = await readFile(
  new URL('../packages/theme/src/effects/network-backdrop/network-background.js', import.meta.url),
  'utf8'
);

test('network reuses nodes within a grid, rebuilds at the mobile boundary and cancels queued work', () => {
  const frames = new Map();
  let serial = 0;
  let resize;
  function element() {
    return {
      children: [],
      append(child) {
        this.children.push(child);
      },
      setAttribute(key, value) {
        this[key] = value;
      },
      replaceChildren(...children) {
        this.children = children;
      },
    };
  }
  const svg = Object.assign(element(), { dataset: {}, clientWidth: 710, clientHeight: 660 });
  const env = {
    AbortController: globalThis.AbortController,
    document: { createElementNS: element, addEventListener() {} },
    window: {
      matchMedia: () => ({ matches: true, addEventListener() {} }),
      addEventListener(event, handler) {
        if (event === 'resize') {
          resize = handler;
        }
      },
    },
    fastUnit: () => 0.5,
    randomIndex: () => 0,
    requestAnimationFrame(callback) {
      frames.set(++serial, callback);
      return serial;
    },
    cancelAnimationFrame(id) {
      frames.delete(id);
    },
  };
  const mount = vm.runInNewContext(
    source.replace(/^import .*;/m, '').replace('export function', 'function') +
      '\nmountNetworkBackground;',
    env
  );
  const dispose = mount(svg, { observeResize: false });
  const original = svg.children[1];
  assert.equal(original.children.length, 9);
  assert.equal(svg.children[0].children.length, 12);
  assert.equal(svg.children[2].children.length, 3);
  function changeWidth(width) {
    svg.clientWidth = width;
    resize();
    resize();
    assert.equal(frames.size, 1);
    const callback = frames.get(serial);
    frames.delete(serial);
    callback();
  }
  changeWidth(720);
  assert.equal(svg.children[1], original);
  assert.equal(original.children[0].cx, '120.00');
  changeWidth(721);
  assert.notEqual(svg.children[1], original);
  assert.equal(svg.children[2].children.length, 7);
  resize();
  dispose();
  assert.equal(frames.size, 0);
});
