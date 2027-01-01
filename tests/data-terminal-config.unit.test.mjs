import { expandTopics } from '../packages/theme/src/project/dl-topics.mjs';
import { enabledLocales } from '../packages/theme/src/project/i18n/home.mjs';
import { URL, fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveDataMenu } from '../packages/theme/src/scripts/data-terminal/menu.js';
import { localizeTopics } from '../packages/theme/src/scripts/data-terminal/i18n/topics.js';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';

const { defineThemeConfig } = await loadProjectModule(
  new URL('../packages/theme/src/project/defaults.ts', import.meta.url).pathname
);
function resolveTerminal(dlData) {
  return defineThemeConfig({ theme: { dlData } }).theme.dlData;
}

const works = ['AF-000001', 'AF-000002'].map((recordId) => ({ recordId, category: 'ai' }));
const topic = {
  id: 'intelligence',
  category: 'ai',
  title: 'AI',
  recordIds: works.map((r) => r.recordId),
};
function leaf(id) {
  return { id, recordId: id };
}
function flatten(nodes) {
  return nodes.flatMap((node) => (node.record ? [node.record.recordId] : flatten(node.children)));
}

test('defineThemeConfig merges a partial terminal config without mutating default settings', () => {
  const config = defineThemeConfig({
    theme: { dlData: { enabled: false } },
  });
  assert.deepEqual(config.theme.dlData, { enabled: false, topics: [], defaultTopic: '' });
  assert.deepEqual(defineThemeConfig({}).theme.dlData, {
    enabled: true,
    topics: [],
    defaultTopic: '',
  });
});

test('only the ordered topic list supplies data and the first nonempty default', () => {
  const topics = [
    { id: 'empty', title: 'Empty', records: [] },
    { id: 'ai', title: 'AI', records: works },
  ];
  assert.deepEqual(resolveTerminal({ topics }), {
    enabled: true,
    defaultTopic: 'ai',
    topics,
  });
  assert.throws(() => resolveTerminal({ enabled: 'true' }), /enabled/);
  assert.throws(() => resolveTerminal({ topics: null }), /array/);
  assert.throws(() => resolveTerminal({ topics: [{}] }), /records/);
});

test('topic children reorder references without copying works or changing Atlas membership', () => {
  const nodes = [
    {
      id: topic.id,
      children: [
        {
          id: 'shelf',
          title: 'Research',
          translations: { 'zh-hant': '研究' },
          children: [leaf('AF-000002')],
        },
        leaf('AF-000001'),
      ],
    },
  ];
  const original = globalThis.structuredClone(nodes);
  const resolved = resolveDataMenu(nodes, [topic], works, 'zh-hant');
  assert.equal(resolved[0].children[0].title, '研究');
  assert.deepEqual(flatten(resolved), ['AF-000002', 'AF-000001']);
  assert.equal(resolved[0].children[0].children[0].record, works[1]);
  assert.deepEqual(nodes, original);
  assert.deepEqual(flatten(resolveDataMenu([], [topic], works)), topic.recordIds);
});

test('invalid references, duplicated works and menu/Atlas discrepancies fail explicitly', () => {
  function resolve(children) {
    return resolveDataMenu([{ id: topic.id, children }], [topic], works);
  }
  assert.throws(() => resolve([leaf('AF-999999')]), /record leaf/);
  assert.throws(() => resolve([leaf('AF-000001')]), /same works/);
  assert.throws(
    () => resolve([leaf('AF-000001'), { id: 'duplicate', recordId: 'AF-000001' }]),
    /Repeated work/
  );

  assert.throws(
    () => resolve([leaf('AF-000001'), { id: 'AF-000001', recordId: 'AF-000002' }]),
    /Duplicate.*ID/
  );
  assert.throws(() => resolve([{ id: 'bad-section', sectionId: 'absent' }]), /section/);
  let deep = leaf('AF-000001');
  for (let i = 0; i < 34; i++) {
    deep = { id: `depth-${i}`, title: 'Nested', children: [deep] };
  }
  assert.throws(() => resolve([deep, leaf('AF-000002')]), /nesting/);
});

test('section and view translations belong to arbitrary topics, without category-specific code', () => {
  const declaration = {
    ...topic,
    category: 'new-research',
    sections: [{ id: 'start', title: 'Origins', description: 'Context' }],
    views: [{ id: 'evolution', title: 'Timeline', type: 'timeline' }],
    translations: {
      'zh-hant': { sectionTitles: { start: '起源' }, viewTitles: { evolution: '演進' } },
    },
  };
  const [translated] = localizeTopics([declaration], 'zh-hant');
  assert.equal(translated.sections[0].title, '起源');
  assert.equal(translated.sections[0].description, 'Context');
  assert.equal(translated.views[0].title, '演進');
  assert.equal(declaration.sections[0].title, 'Origins');
});

test('configured demo menu and each localized Atlas contain exactly the same canonical works', async () => {
  const { THEME_CONFIG } = await loadProjectModule(
    fileURLToPath(new URL('../src/site.config.ts', import.meta.url))
  );
  const registry = THEME_CONFIG.theme.dlData.topics;
  const { atlas, records } = expandTopics(registry);
  for (const locale of enabledLocales(THEME_CONFIG.i18n)) {
    const localized = localizeTopics(atlas, locale);
    const tree = resolveDataMenu(registry, localized, records, locale);
    assert.equal(flatten(tree).length, records.length);
    for (const node of tree) {
      const expected = localized.find((topic) => topic.category === node.category);
      assert.deepEqual(flatten([node]), expected.recordIds);
      for (const section of expected.sections || []) {
        assert.equal(
          node.children.find((child) => child.sectionNodeId === section.nodeId).title,
          `${section.number} / ${expected.translations[locale].sectionTitles[section.id]}`
        );
      }
    }
  }
});

test('a self-contained topic defaults to a timeline and keeps untranslated fields', () => {
  const single = {
    id: 'notes',
    title: 'Notes',
    records: [{ id: 'AF-900000', title: 'First', url: 'https://example.org/', year: 1990 }],
  };
  const { atlas, records, knowledge } = expandTopics([single]);
  assert.equal(records[0].published, '1990');
  assert.equal(records[0].sourceUrl, 'https://example.org/');
  assert.equal(localizeTopics(atlas, 'ja')[0].title, 'Notes');
  assert.deepEqual(atlas[0].views, [{ id: 'timeline', type: 'timeline' }]);
  assert.deepEqual(knowledge[0].relations, []);
  assert.deepEqual(flatten(resolveDataMenu([], atlas, records)), ['AF-900000']);
  assert.throws(() => expandTopics([single, single]), /duplicate/);
  assert.throws(
    () => expandTopics([{ ...single, relations: [{ from: 'AF-900000', to: 'missing' }] }]),
    /endpoint/
  );
  assert.deepEqual(expandTopics([]).records, []);
  assert.deepEqual(resolveTerminal().topics, []);
});
