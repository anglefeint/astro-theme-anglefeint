import { test } from 'node:test';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { getDataLabels } from '../packages/theme/src/scripts/data-terminal/labels.js';
import {
  interfaceKeys,
  interfaceLocales,
} from '../packages/theme/src/scripts/data-terminal/i18n/interface.js';
import {
  readerLocales,
  controlLocales,
} from '../packages/theme/src/scripts/data-terminal/i18n/controls.js';
import { localizeTopics } from '../packages/theme/src/scripts/data-terminal/i18n/topics.js';
import { dataLocaleHref } from '../packages/theme/src/scripts/data-terminal/page-chrome.js';
const locales = ['en', 'zh', 'zh-hant', 'ja', 'ko', 'de', 'es', 'pt-br', 'ru'];
test('all supported DL Data locales cover interface, reader and window controls', () => {
  const keys = Object.keys(getDataLabels('en')).sort();
  for (const locale of locales) {
    const labels = getDataLabels(locale);
    assert.deepEqual(Object.keys(labels).sort(), keys, locale);
    assert.ok(
      Object.values(labels).every((value) => (typeof value === 'string' ? value.trim() : true))
    );
    assert.deepEqual(Object.keys(readerLocales[locale]), Object.keys(readerLocales.en));
    assert.deepEqual(Object.keys(controlLocales[locale]), Object.keys(controlLocales.en));
    if (!['en', 'zh'].includes(locale)) {
      assert.deepEqual(Object.keys(interfaceLocales[locale]), interfaceKeys);
    }
    if (locale !== 'en') {
      assert.notEqual(labels.externalTitle, getDataLabels('en').externalTitle);
    }
  }
  assert.equal(getDataLabels('ZH-HANT').fileBrowser, '檔案');
  assert.equal(getDataLabels('unknown').reader.next, 'Next page');
});
test('localized chapter headings preserve canonical identities and source membership', () => {
  const topics = [
    {
      id: 'collection',
      category: 'secret-war',
      translations: { ja: { sectionTitles: { 'cold-war': '冷戦' } } },
      sections: [
        {
          id: 'cold-war',
          nodeId: 'stable',
          recordIds: ['AF-000095'],
          title: 'The Cold War',
          description: 'Bilingual · 双语',
          period: '1945–1991',
        },
      ],
    },
  ];
  const original = globalThis.structuredClone(topics);
  const [translated] = localizeTopics(topics, 'ja');
  assert.equal(translated.sections[0].title, '冷戦');
  assert.equal(
    localizeTopics([{ ...topics[0], translations: undefined }], 'ja')[0].sections[0].title,
    'The Cold War'
  );
  assert.deepEqual(translated.sections[0].recordIds, ['AF-000095']);
  assert.equal(translated.sections[0].nodeId, 'stable');
  assert.deepEqual(topics, original);
});
test('language navigation keeps current source, directory, view and private hash on the same origin', () => {
  assert.equal(
    dataLocaleHref(
      '/ja/dldata/',
      'https://example.test/zh/dldata/#atlas/resident-evil?record=AF-000097&view=structure'
    ),
    'https://example.test/ja/dldata/#atlas/resident-evil?record=AF-000097&view=structure'
  );
  const privateUrl = 'https://example.test/zh/dldata/#files/user-research?record=U-ABC';
  assert.equal(
    dataLocaleHref('/de/dldata/AF-000001/', privateUrl),
    'https://example.test/de/dldata/#files/user-research?record=U-ABC'
  );
  assert.equal(
    dataLocaleHref('https://other.test/ja/dldata/', privateUrl),
    'https://other.test/ja/dldata/'
  );
});

test('shared chrome resize updates source-window bounds and disconnects on navigation', async (t) => {
  const { mountDataChrome } =
    await import('../packages/theme/src/scripts/data-terminal/page-chrome.js');
  const previous = globalThis.ResizeObserver;
  let callback,
    disconnected = false,
    cleanup,
    top = 112;
  globalThis.ResizeObserver = class {
    constructor(cb) {
      callback = cb;
    }
    observe() {}
    disconnect() {
      disconnected = true;
    }
  };
  t.after(() => {
    globalThis.ResizeObserver = previous;
  });
  const values = new Map();
  const title = { getBoundingClientRect: () => ({ bottom: top }) };
  const keys = { getBoundingClientRect: () => ({ height: 44 }) };
  const system = {
    style: { setProperty: (key, value) => values.set(key, value) },
    querySelector: (selector) => (selector === '.dt-header' ? title : keys),
  };
  const root = {
    dataset: {},
    getBoundingClientRect: () => ({ height: 70 }),
    addEventListener() {},
    removeEventListener() {},
    ownerDocument: {
      querySelector: () => system,
      addEventListener: (_, cb) => {
        cleanup = cb;
      },
    },
  };
  mountDataChrome(root, new URL('https://example.test/en/dldata/'));
  assert.equal(values.get('--dt-safe-top'), '120px');
  assert.equal(values.get('--dt-safe-bottom'), '60px');
  assert.equal(values.get('--dt-site-header-height'), '70px');
  top = 152;
  callback();
  assert.equal(values.get('--dt-safe-top'), '160px');
  cleanup();
  assert.equal(disconnected, true);
  assert.equal(root.dataset.languageReady, undefined);
});
