import { URL } from 'node:url';
import { nativeEnvironment } from './native-dom.mjs';
import { sourceWindowTemplate } from './data-source-window.mjs';
import { initDataTerminal } from '../../packages/theme/src/scripts/data-terminal/controller.js';

export function mountTerminal(t, initialPath) {
  const f = nativeEnvironment(t),
    root = f.node('main'),
    payload = f.node('script');
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'location');
  globalThis.location = new URL(initialPath, 'https://example.test');
  t.after(() => {
    if (saved) {
      Object.defineProperty(globalThis, 'location', saved);
    } else {
      delete globalThis.location;
    }
  });
  const records = populatePayload(payload);
  const externalTabs = [];
  f.window.open = (...args) => {
    externalTabs.push(args);
    return null;
  };
  const { selectors, links, menuFolders } = bindPanels(f, root, records);

  const search = { dataset: { labels: '{}' } };
  f.document.querySelector = (selector) => {
    if (selector === '[data-search]') {
      return search;
    }
    return selector === '[data-terminal]' ? root : null;
  };
  f.document.querySelectorAll = () => [];
  f.document.getElementById = () => payload;
  const entries = [];
  f.window.history = {
    pushState(_s, _t, url) {
      entries.push(url.href);
      this.state = _s;
      globalThis.location = new URL(url);
    },
  };
  selectors.get('.dt-command').contains = () => true;
  initDataTerminal({ searchIndex });
  f.cleanup.push(() => f.event(f.window, 'pagehide'));
  function viewers() {
    return root.children.filter((n) => n.tagName === 'DIALOG' && !('externalConfirm' in n.dataset));
  }
  return {
    f,
    root,
    records,
    externalTabs,
    selectors,
    links,
    menuFolders,
    entries,
    viewers,
    searchIndex,
  };
}

function populatePayload(payload) {
  const records = [1, 2].map((n) => ({
    recordId: `AF-00000${n}`,
    title: `Source ${n}`,
    category: 'computing',
    published: n === 1 ? '1950' : '1955',
    sourceUrl: `https://source.test/${n}`,
    tags: [],
    related: [],
  }));
  records.push({
    recordId: 'AF-000003',
    title: 'External source',
    category: 'computing',
    sourceUrl: 'https://source.test/external',
    openMode: 'external',
    tags: [],
    related: [],
  });
  payload.textContent = JSON.stringify({
    records: [
      ...records,
      { ...records[0], recordId: 'AF-999999', category: 'other', title: 'Other directory work' },
    ],
    locale: 'en',
    base: '/en/dldata/',
    initialId: records[0].recordId,
    knowledge: {
      entities: [{ id: 'concept-test-chapter', kind: 'concept', label: 'Chapter' }],
      relations: [
        {
          id: 'chapter-work',
          from: 'AF-000002',
          to: 'concept-test-chapter',
          type: 'belongs_to',
          basis: 'curation',
          evidence: ['https://source.test/2'],
        },
      ],
    },
    openOnLoad: true, // A legacy cached payload must not auto-open either.
  });
  return records;
}

function bindPanels(f, root, records) {
  const selectors = new Map(
    [
      ['[data-source-tabs]', 'div'],
      ['[data-docked-files]', 'div'],
      ['[data-docked-graph]', 'div'],
      ['[data-announcement]', 'p'],
      ['[data-tree]', 'div'],
      ['[data-results-section]', 'section'],
      ['[data-results-title]', 'h2'],
      ['[data-results]', 'ul'],
      ['[data-no-results]', 'p'],
      ['.dt-command', 'section'],
      ['[data-command-surface]', 'div'],
      ['[data-command-input]', 'textarea'],
      ['[data-command-output]', 'pre'],
      ['[data-console-toggle]', 'button'],
    ].map(([selector, tag]) => [selector, f.node(tag)])
  );
  selectors.set('[data-source-window-template]', sourceWindowTemplate(f));
  f.document.createElementNS = (_, tag) => f.node(tag);
  root.querySelector = (selector) => selectors.get(selector) || null;
  const links = records.map((r) => {
    const a = f.node('a');
    a.dataset.open = r.recordId;
    a.closest = (s) => (s === '[data-open]' ? a : null);
    return a;
  });
  const menuFolders = records.map((record, index) => {
    const folder = f.node('details');
    folder.dataset.menuFolder = `nested-${index}`;
    folder.dataset.menuRecords = JSON.stringify([record.recordId]);
    folder.open = false;
    return folder;
  });

  root.querySelectorAll = (selector) => {
    if (selector === '[data-open]') {
      return links;
    }
    return selector === '[data-menu-folder]' ? menuFolders : [];
  };
  return { selectors, links, menuFolders };
}

async function searchIndex(query) {
  const ids =
    { Other: ['AF-999999'], Source: ['AF-000001', 'AF-000002', 'AF-000003'] }[query] || [];
  return ids.map((id) => ({ data: async () => ({ url: '/en/dldata/' + id + '/' }) }));
}
