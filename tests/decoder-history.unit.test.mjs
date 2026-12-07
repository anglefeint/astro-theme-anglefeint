import test from 'node:test';
import assert from 'node:assert/strict';
import { renderDecoderHistory } from '../packages/theme/src/scripts/decoder/history.js';

class Element extends globalThis.EventTarget {
  children = [];
  open = false;
  textContent = '';
  constructor(tag, doc) {
    super();
    this.tag = tag;
    this.ownerDocument = doc;
  }
  append(...nodes) {
    this.children.push(...nodes);
  }
  replaceChildren(...nodes) {
    this.children = nodes;
  }
}
function fixture() {
  const doc = { createElement: (tag) => new Element(tag, doc) };
  const root = new Element('ol', doc);
  const events = new globalThis.AbortController();
  const calls = [];
  const records = [
    { format: 'base64', input: 'SGVsbG8=', text: 'Hello', steps: ['decode'] },
    { format: 'hex', input: '61', text: 'x'.repeat(16385) },
  ];
  renderDecoderHistory(root, records, {
    labels: { input: 'Input', output: 'Output' },
    pageLabels: { back: 'Back', decode: 'Decode' },
    formatName: (value) => value.toUpperCase(),
    onBack: (...args) => calls.push(args),
    signal: events.signal,
  });
  return { root, records, calls, events };
}
const toggle = (details, open) => {
  details.open = open;
  details.dispatchEvent(new globalThis.Event('toggle'));
};
test('history materializes exact result text and steps only once on first open', () => {
  const f = fixture();
  assert.equal(f.root.children.length, 2);
  const details = f.root.children[0].children[0];
  assert.deepEqual(
    details.children.map((node) => node.tag),
    ['summary']
  );
  assert.equal(details.children[0].textContent, 'BASE64');
  toggle(details, false);
  assert.equal(details.children.length, 1);
  toggle(details, true);
  assert.deepEqual(
    details.children.filter((node) => node.tag === 'pre').map((n) => n.textContent),
    ['SGVsbG8=', 'Hello']
  );
  assert.equal(
    details.children.find((node) => node.tag === 'ol').children[0].textContent,
    'Decode'
  );
  const count = details.children.length;
  toggle(details, false);
  toggle(details, true);
  assert.equal(details.children.length, count);
  details.children.at(-1).dispatchEvent(new globalThis.Event('click'));
  assert.deepEqual(f.calls, [[f.records[0], 0]]);
  f.events.abort();
});
test('history retains size guard and abort removes expansion/back handlers', () => {
  const f = fixture();
  const first = f.root.children[0].children[0];
  const second = f.root.children[1].children[0];
  toggle(second, true);
  assert.equal(second.children.at(-1).disabled, true);
  f.events.abort();
  toggle(first, true);
  assert.equal(first.children.length, 1);
  second.children.at(-1).dispatchEvent(new globalThis.Event('click'));
  assert.equal(f.calls.length, 0);
});
