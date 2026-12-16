import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeEnvironment } from './fixtures/native-dom.mjs';
import { createDecoderController } from '../packages/theme/src/scripts/decoder/controller.js';

test('editing and restarting invalidate pending decoder work and release submit listeners', async (t) => {
  const f = nativeEnvironment(t);
  const form = f.node('form');
  form.className = 'hacker-decoder-form';
  const fields = new Map();
  function field(selector) {
    if (!fields.has(selector)) {
      fields.set(selector, f.node('input'));
    }
    return fields.get(selector);
  }
  form.querySelector = field;
  const controller = createDecoderController(form, {
    ready: 'ready',
    running: 'pending',
    invalid: 'invalid',
  });
  f.cleanup.push(controller.stop);
  const input = field('[name="decoder-input"]');
  const status = field('.hacker-decoder-status');
  field('[name="decoder-task"]').value = 'address';
  input.value = 'invalid';
  controller.start();
  f.event(form, 'submit');
  assert.equal(status.textContent, 'pending');
  f.event(input, 'input');
  await import('../packages/theme/src/scripts/decoder/crypto/index.js');
  await new Promise((resolve) => globalThis.setImmediate(resolve));
  assert.equal(status.textContent, 'ready');
  f.event(form, 'submit');
  controller.start();
  await new Promise((resolve) => globalThis.setImmediate(resolve));
  assert.equal(status.textContent, 'ready');
  f.event(form, 'submit');
  await new Promise((resolve) => globalThis.setImmediate(resolve));
  assert.equal(status.textContent, 'invalid');
  controller.stop();
  assert.equal(f.event(form, 'submit').defaultPrevented, false);
});
