import { expandTopics } from '../packages/theme/src/project/dl-topics.mjs';
import { demoDlData } from './fixtures/data-topics.mjs';
import { URL } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDataTerminal } from '../packages/theme/src/project/dl-data.mjs';
import { resolveDataMenu } from '../packages/theme/src/scripts/data-terminal/menu.js';
import { localizeTopics } from '../packages/theme/src/scripts/data-terminal/i18n/topics.js';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';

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

test('defineThemeConfig merges a partial terminal config without mutating default settings', async () => {
  const { defineThemeConfig } = await loadProjectModule(
    new URL('../packages/theme/src/project/defaults.ts', import.meta.url).pathname
  );
  const config = defineThemeConfig({
    theme: { dlData: { enabled: false, content: { atlas: './src/research/atlas' } } },
  });
  assert.equal(config.theme.dlData.enabled, false);
  assert.equal(config.theme.dlData.content.atlas, './src/research/atlas');
  assert.equal(config.theme.dlData.content.records, './src/content/dl-data');
  assert.equal(defineThemeConfig({}).theme.dlData.enabled, true);
});

test('site settings preserve defaults, accept personal paths and reject unsafe loader paths', () => {
  const defaults = normalizeDataTerminal();
  const custom = normalizeDataTerminal({
    enabled: false,
    defaultTopic: 'intelligence',
    content: { atlas: './src/research/views' },
  });
  assert.equal(custom.enabled, false);
  assert.equal(custom.defaultTopic, 'intelligence');
  assert.equal(custom.content.atlas, './src/research/views');
  assert.equal(custom.content.records, defaults.content.records);
  assert.equal(normalizeDataTerminal().enabled, true);
  for (const records of [
    '/tmp/dldata',
    '../dldata',
    'https://dldata.test',
    './src/**/*.md',
    'src\\dldata',
    '',
  ]) {
    assert.throws(
      () => normalizeDataTerminal({ content: { records } }),
      /project-relative directory/
    );
  }
  assert.throws(() => normalizeDataTerminal({ enabled: 'true' }), /enabled/);
  assert.throws(() => normalizeDataTerminal({ menu: {} }), /array/);
});

test('recursive menus reorder references without copying works or changing Atlas membership', () => {
  const nodes = [
    {
      id: 'shelf',
      title: 'Research',
      translations: { zh: '研究' },
      children: [
        {
          id: 'ai',
          topicId: topic.id,
          children: [
            { id: 'later', title: 'Later', children: [leaf('AF-000002')] },
            leaf('AF-000001'),
          ],
        },
      ],
    },
  ];
  const original = globalThis.structuredClone(nodes);
  const resolved = resolveDataMenu(nodes, [topic], works, 'zh');
  assert.equal(resolved[0].title, '研究');
  assert.deepEqual(flatten(resolved), ['AF-000002', 'AF-000001']);
  assert.equal(resolved[0].children[0].children[0].children[0].record, works[1]);
  assert.deepEqual(nodes, original);
  assert.deepEqual(flatten(resolveDataMenu([], [topic], works)), topic.recordIds);
});

test('invalid references, duplicated works and menu/Atlas discrepancies fail explicitly', () => {
  function resolve(children) {
    return resolveDataMenu([{ id: 'ai', topicId: topic.id, children }], [topic], works);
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
  assert.throws(() => resolveDataMenu([{ id: 'a', topicId: 'missing' }], [topic], works), /topic/);
  assert.throws(
    () => resolveDataMenu([{ id: 'a', title: 'A', children: [leaf('AF-000001')] }], [topic], works),
    /include each Atlas/
  );
  assert.throws(() => resolve([{ id: 'bad-section', sectionId: 'absent' }]), /section/);
  assert.throws(
    () => resolveDataMenu([{ id: 'both', topicId: topic.id, sectionId: 'start' }], [topic], works),
    /cannot also be a section/
  );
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
    translations: { zh: { sectionTitles: { start: '起源' }, viewTitles: { evolution: '演进' } } },
  };
  const [translated] = localizeTopics([declaration], 'zh');
  assert.equal(translated.sections[0].title, '起源');
  assert.equal(translated.sections[0].description, 'Context');
  assert.equal(translated.views[0].title, '演进');
  assert.equal(declaration.sections[0].title, 'Origins');
});

test('configured demo menu and each localized Atlas contain exactly the same canonical works', async () => {
  const { topics, records, menu } = await demoDlData();
  for (const locale of ['en', 'zh', 'zh-hant', 'ja', 'ko', 'de', 'es', 'pt-br', 'ru']) {
    const localized = localizeTopics(topics, locale);
    const tree = resolveDataMenu(menu, localized, records, locale);
    assert.equal(flatten(tree).length, 62);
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
  assert.equal(normalizeDataTerminal().topics, undefined);
});
