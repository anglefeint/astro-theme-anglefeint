import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';
import vm from 'node:vm';

import * as shaders from '../packages/theme/src/scripts/home-mirror-shaders.js';
const source = (
  await readFile(new URL('../packages/theme/src/scripts/home-mirror.js', import.meta.url), 'utf8')
).replace(/^import .*home-mirror-shaders\.js';/m, '');
function fixture() {
  const { gl, calls } = recordWebGL();
  const surface = Object.assign(target(), { hidden: false, disabled: false });
  const stateWrites = [],
    opacityWrites = [];
  let rect = { left: 100, top: 120, width: 260, height: 225 },
    color = 'rgba(96, 255, 128, 0.4)',
    now = 100,
    disposed = 0;
  const Canvas = createCanvas({ surface, gl, calls }, { stateWrites, opacityWrites }, () => rect);
  const canvas = new Canvas(),
    sample = new Canvas();
  const document = Object.assign(target(), {
    hidden: false,
    querySelector: () => canvas,
    createElement: () => sample,
  });
  const window = target();
  const sandbox = vm.createContext({
    ...shaders,
    document,
    window,
    HTMLCanvasElement: Canvas,
    innerWidth: 1440,
    innerHeight: 900,
    devicePixelRatio: 2,
    performance: { now: () => now },
    matchMedia: () => ({ matches: true }),
    getComputedStyle: () => ({ borderTopColor: color }),
  });
  // Keep reduced motion off while retaining a fine pointer.
  sandbox.matchMedia = (query) => ({ matches: !query.includes('prefers-reduced-motion') });
  const create = vm.runInContext(
    source.replace('export function', 'function') + '\ncreateHomeMirror;',
    sandbox
  );
  const background = { width: 2880, height: 1800 };
  const control = create(background, { onDispose: () => disposed++ });
  assert.equal(create(background), control);
  return {
    canvas,
    sample,
    surface,
    document,
    window,
    calls,
    background,
    control,
    stateWrites,
    opacityWrites,
    resize(next = {}, dpr = sandbox.devicePixelRatio) {
      rect = { ...rect, ...next };
      sandbox.devicePixelRatio = dpr;
      window.emit('resize');
    },
    setColor(value) {
      color = value;
    },
    step(time) {
      now = time;
      control.draw(time);
    },
    get disposed() {
      return disposed;
    },
  };
}

test('same-sized mirror keeps buffers and viewport while crop position and seam color update', () => {
  const f = fixture();
  const canvasWrites = { ...f.canvas.writes },
    sampleWrites = { ...f.sample.writes };
  const viewports = f.calls.viewport.length;
  f.setColor('rgba(20, 30, 40, 0.7)');
  f.resize({ left: 200, top: 240 });
  f.resize({}, 3);
  assert.deepEqual(f.canvas.writes, canvasWrites);
  assert.deepEqual(f.sample.writes, sampleWrites);
  assert.equal(f.calls.viewport.length, viewports);
  f.step(200);
  assert.deepEqual(f.calls.copy.at(-1), [f.background, 400, 480, 520, 450, 0, 0, 390, 338]);
  assert.deepEqual(f.calls.uniform4f.at(-1), ['seamColor', 20 / 255, 30 / 255, 40 / 255, 0.7]);
  assert.equal(f.calls.texImage2D.length, 1);
  assert.equal(f.calls.texSubImage2D.length, 1);
  f.control.dispose();
});

test('only changed backing dimensions reset and actual DPR changes still reallocate', () => {
  const f = fixture(),
    writes = { ...f.canvas.writes };
  f.resize({ width: 240 });
  assert.deepEqual(f.canvas.writes, { width: writes.width + 1, height: writes.height });
  assert.deepEqual(f.sample.writes, f.canvas.writes);
  assert.deepEqual(f.calls.viewport.at(-1), [0, 0, 360, 338]);
  f.step(200);
  assert.equal(f.calls.texImage2D.length, 2);
  f.resize({}, 1);
  assert.equal(f.canvas.width, 240);
  assert.equal(f.canvas.height, 225);
  assert.deepEqual(f.calls.viewport.at(-1), [0, 0, 240, 225]);
  f.step(300);
  assert.equal(f.calls.texImage2D.length, 3);
  f.control.dispose();
});

test('unchanged DOM states are not rewritten and pointer uniforms still follow movement', () => {
  const f = fixture();
  for (let i = 0; i < 10; i++) {
    f.document.emit('pointermove', { clientX: 0, clientY: 0, pointerType: 'mouse' });
  }
  assert.deepEqual(f.stateWrites, ['cracked']);
  for (let i = 0; i < 10; i++) {
    f.document.emit('pointermove', { clientX: 230, clientY: 210, pointerType: 'mouse' });
  }
  assert.deepEqual(f.stateWrites, ['cracked', 'liquid']);
  f.step(200);
  f.step(240);
  f.step(280);
  assert.deepEqual(f.calls.uniform2fv.at(-1), ['pointer', [0.5, 0.4]]);
  assert.deepEqual(f.opacityWrites, ['1']);
  assert.equal(f.calls.drawArrays.length, 4);
  f.document.emit('pointerleave');
  f.document.emit('pointerleave');
  assert.deepEqual(f.stateWrites, ['cracked', 'liquid', 'cracked']);
  f.control.dispose();
});

test('repair fade and idempotent cleanup retain their original timing', () => {
  const f = fixture();
  f.surface.emit('click');
  assert.equal(f.surface.disabled, true);
  assert.equal(f.canvas.dataset.state, 'repairing');
  f.step(525);
  assert.equal(f.canvas.style.opacity, '0.5');
  assert.ok(f.calls.uniform1f.some(([name, value]) => name === 'repair' && value === 0.5));
  f.step(950);
  assert.equal(f.canvas.dataset.state, 'repaired');
  assert.equal(f.surface.hidden, true);
  assert.equal(f.canvas.width, 0);
  assert.equal(f.sample.width, 0);
  assert.equal(f.disposed, 1);
  f.control.dispose();
  f.window.emit('resize');
  assert.equal(f.disposed, 1);
  assert.equal(f.calls.deleteTexture.length, 1);
  assert.equal(f.calls.deleteShader.length, 2);
});

test('pausing twice during repair excludes the full pause from elapsed time', () => {
  const f = fixture();
  f.surface.emit('click');
  f.step(525);
  f.control.pause();
  const frames = f.calls.drawArrays.length;
  f.step(1025);
  f.control.pause();
  f.step(1525);
  assert.equal(f.calls.drawArrays.length, frames);
  f.control.resume();
  assert.equal(f.canvas.style.opacity, '0.5');
  f.step(1950);
  assert.equal(f.canvas.dataset.state, 'repaired');
  assert.equal(f.disposed, 1);
});

function target() {
  const listeners = new Map();
  return {
    addEventListener(name, fn) {
      const group = listeners.get(name) ?? new Set();
      group.add(fn);
      listeners.set(name, group);
    },
    removeEventListener(name, fn) {
      listeners.get(name)?.delete(fn);
    },
    emit(name, event = {}) {
      listeners.get(name)?.forEach((fn) => fn(event));
    },
  };
}

function recordWebGL() {
  const calls = {
    viewport: [],
    copy: [],
    texImage2D: [],
    texSubImage2D: [],
    uniform4f: [],
    uniform2fv: [],
    uniform1f: [],
    drawArrays: [],
    deleteTexture: [],
    deleteBuffer: [],
    deleteProgram: [],
    deleteShader: [],
  };
  const gl = {
    createProgram: () => ({}),
    createShader: () => ({}),
    createBuffer: () => ({}),
    createTexture: () => ({}),
    shaderSource() {},
    compileShader() {},
    attachShader() {},
    linkProgram() {},
    useProgram() {},
    bindBuffer() {},
    bufferData() {},
    enableVertexAttribArray() {},
    vertexAttribPointer() {},
    bindTexture() {},
    texParameteri() {},
    uniform2f() {},
    uniform2fv(name, value) {
      calls.uniform2fv.push([name, Array.from(value)]);
    },
    getShaderParameter: () => true,
    getProgramParameter: () => true,
    getAttribLocation: () => 0,
    getUniformLocation: (_, name) => name,
  };
  for (const name of Object.keys(calls)) {
    if (name !== 'copy' && name !== 'uniform2fv') {
      gl[name] = (...args) => calls[name].push(args);
    }
  }
  return { gl, calls };
}
function createCanvas({ surface, gl, calls }, { stateWrites, opacityWrites }, getRect) {
  return class Canvas {
    backingWidth = 300;
    backingHeight = 150;
    writes = { width: 0, height: 0 };
    dataset = new Proxy(
      {},
      {
        set(object, key, value) {
          if (key === 'state') {
            stateWrites.push(value);
          }
          object[key] = value;
          return true;
        },
      }
    );
    style = new Proxy(
      { opacity: '' },
      {
        set(object, key, value) {
          if (key === 'opacity') {
            opacityWrites.push(value);
          }
          object[key] = value;
          return true;
        },
      }
    );
    get width() {
      return this.backingWidth;
    }
    set width(value) {
      this.writes.width++;
      this.backingWidth = value;
    }
    get height() {
      return this.backingHeight;
    }
    set height(value) {
      this.writes.height++;
      this.backingHeight = value;
    }
    getBoundingClientRect() {
      return {
        ...getRect(),
        right: getRect().left + getRect().width,
        bottom: getRect().top + getRect().height,
      };
    }
    closest(selector) {
      return selector === '.home-mirror-surface' ? surface : {};
    }
    getContext(kind) {
      return kind === 'webgl'
        ? gl
        : { clearRect() {}, drawImage: (...args) => calls.copy.push(args) };
    }
  };
}
