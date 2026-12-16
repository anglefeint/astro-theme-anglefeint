import test from 'node:test';
import { URL } from 'node:url';
import { setImmediate, setTimeout, clearTimeout } from 'node:timers';
import assert from 'node:assert/strict';
import {
  initFragmentSignalPages,
  validateSignalPage,
} from '../packages/theme/src/scripts/fragment-signal-pages.js';

function payload(page, totalCount = 13) {
  return {
    version: 1,
    page,
    totalCount,
    totalPages: Math.ceil(totalCount / 6),
    entries: Array.from({ length: Math.min(6, totalCount - (page - 1) * 6) }, (_, i) => ({
      href: `/en/fragments/Test${String((page - 1) * 6 + i).padStart(4, '0')}/`,
      date: '2026-11-13T00:00:00Z',
      preview: { text: '<b>literal excerpt</b>', code: '<script>literal code</script>' },
    })),
  };
}
function options(page) {
  return {
    page,
    totalCount: 13,
    archiveURL: new URL('https://example.com/en/fragments/'),
  };
}

test('preview pages reject mismatched deployments, external destinations and unsafe media', () => {
  assert.equal(validateSignalPage(payload(2), options(2)).length, 6);
  for (const mutate of [
    (data) => data.totalCount++,
    (data) => data.entries.pop(),
    (data) => (data.entries[0].href = 'https://evil.example/en/fragments/Test0020/'),
    (data) => (data.entries[0].preview.image = { src: 'javascript:alert(1)' }),
  ]) {
    const data = payload(2);
    mutate(data);
    assert.throws(() => validateSignalPage(data, options(2)));
  }
});

class Node extends globalThis.EventTarget {
  constructor(tag = '') {
    super();
    this.tagName = tag;
    this.children = [];
    this.attributes = {};
    this.style = {};
    this.value = '';
    this.hidden = false;
  }
  get childNodes() {
    return this.children;
  }
  append(...nodes) {
    this.children.push(...nodes);
  }
  replaceChildren(...nodes) {
    this.children = nodes;
  }
  setAttribute(key, value) {
    this.attributes[key] = value;
  }
  cloneNode() {
    const node = new Node(this.tagName);
    node.textContent = this.textContent;
    return node;
  }
}
function flush() {
  return new Promise((resolve) => setImmediate(resolve));
}
function setup(fetch, totalCount = 13) {
  const old = ['window', 'document', 'fetch'].map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  Object.assign(globalThis, {
    window: { location: new URL('https://example.com/en/'), setTimeout, clearTimeout },
    document: { createElement: (tag) => new Node(tag) },
    fetch,
  });
  const root = new Node();
  root.dataset = {
    previewRoot: '/en/fragments/preview/',
    previewTotal: String(totalCount),
    previewError: 'Retry or open all.',
  };
  const nodes = Object.fromEntries(
    [
      '[data-signal-pager]',
      '[data-signal-page]',
      '[data-signal-prev]',
      '[data-signal-next]',
      '.fragment-signal-entries',
      '.fragment-signal-scroll',
      '[data-signal-page-status]',
    ].map((key) => [key, new Node(key)])
  );
  nodes['.fragment-signal-entries'].append(new Node('initial'));
  root.querySelector = (key) => nodes[key];
  const dispose = initFragmentSignalPages(root);
  return {
    nodes,
    dispose,
    restore: () => {
      dispose();
      for (const [key, descriptor] of old) {
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          delete globalThis[key];
        }
      }
    },
  };
}

test('pager loads on demand, preserves content on failure, retries, clamps jumps and caches pages', async () => {
  let requests = 0,
    fail = false;
  const f = setup(async (url) => {
    requests++;
    if (fail) {
      throw new Error('offline');
    }
    return { ok: true, json: async () => payload(Number(url.pathname.match(/(\d+)\.json$/)[1])) };
  });
  try {
    const n = f.nodes,
      input = n['[data-signal-page]'],
      next = n['[data-signal-next]'],
      prev = n['[data-signal-prev]'];
    function jump(value) {
      input.value = value;
      n['[data-signal-pager]'].dispatchEvent(new globalThis.Event('submit', { cancelable: true }));
    }
    assert.equal(requests, 0);
    assert.equal(prev.disabled, true);
    next.dispatchEvent(new globalThis.Event('click'));
    await flush();
    assert.equal(input.value, '2');
    assert.equal(requests, 1);
    const rendered = n['.fragment-signal-entries'].children;
    assert.equal(rendered.length, 6);
    assert.equal(rendered[0].children[0].children[0].children[0].textContent, '07');
    assert.equal(n['.fragment-signal-scroll'].scrollTop, 0);
    assert.equal(rendered[0].children[0].children[1].textContent, '<b>literal excerpt</b>');
    fail = true;
    input.value = '999';
    input.dispatchEvent(new globalThis.Event('input'));
    assert.equal(input.style.width, '3ch');
    input.dispatchEvent(new globalThis.Event('blur'));
    assert.equal(input.value, '999', 'focusing the jump button must preserve the entered page');
    jump('999');
    await flush();
    assert.equal(input.value, '2');
    assert.equal(n['[data-signal-page-status]'].hidden, false);
    assert.equal(n['.fragment-signal-entries'].children, rendered);
    fail = false;
    jump('999');
    await flush();
    assert.equal(input.value, '3');
    assert.equal(next.disabled, true);
    jump('0');
    await flush();
    assert.equal(input.value, '1');
    next.dispatchEvent(new globalThis.Event('click'));
    await flush();
    assert.equal(requests, 3, 'returning to page 2 uses cached data');
    jump('not-a-page');
    assert.equal(input.value, '2');
    f.dispose();
    next.dispatchEvent(new globalThis.Event('click'));
    await flush();
    assert.equal(requests, 3);
  } finally {
    f.restore();
  }
});

test('obsolete preview response cannot replace a later page selection', async () => {
  const pending = new Map();
  const f = setup(
    (url, { signal }) =>
      new Promise((resolve) =>
        pending.set(Number(url.pathname.match(/(\d+)\.json$/)[1]), { resolve, signal })
      )
  );
  try {
    const n = f.nodes,
      input = n['[data-signal-page]'];
    function jump(value) {
      input.value = value;
      n['[data-signal-pager]'].dispatchEvent(new globalThis.Event('submit', { cancelable: true }));
    }
    jump('3');
    jump('2');
    assert.equal(pending.get(3).signal.aborted, true);
    pending.get(2).resolve({ ok: true, json: async () => payload(2) });
    await flush();
    pending.get(3).resolve({ ok: true, json: async () => payload(3) });
    await flush();
    assert.equal(input.value, '2');
  } finally {
    f.restore();
  }
});

test('pager stays visible for one page and supports direct jumps across 300 fragments', async () => {
  for (const total of [1, 300]) {
    const f = setup(
      async (url) => ({
        ok: true,
        json: async () => payload(Number(url.pathname.match(/(\d+)\.json$/)[1]), total),
      }),
      total
    );
    try {
      const n = f.nodes;
      assert.equal(n['[data-signal-pager]'].hidden, false);
      assert.equal(n['[data-signal-next]'].disabled, total === 1);
      if (total === 300) {
        n['[data-signal-page]'].value = '50';
        n['[data-signal-pager]'].dispatchEvent(
          new globalThis.Event('submit', { cancelable: true })
        );
        await flush();
        assert.equal(n['[data-signal-page]'].value, '50');
        assert.equal(n['[data-signal-next]'].disabled, true);
        const entries = n['.fragment-signal-entries'].children;
        assert.equal(entries.length, 6);
        assert.equal(entries[0].children[0].children[0].children[0].textContent, '295');
      }
    } finally {
      f.restore();
    }
  }
});
