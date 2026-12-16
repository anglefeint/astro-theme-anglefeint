import { demoDlData } from './fixtures/data-topics.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  localizeRecords,
  localizeKnowledge,
  recordDisplayTitle,
} from '../packages/theme/src/scripts/data-terminal/i18n/content.js';
import { localizeTopics } from '../packages/theme/src/scripts/data-terminal/i18n/topics.js';
import {
  decorateRecords,
  validateKnowledge,
} from '../packages/theme/src/scripts/data-terminal/atlas/knowledge.js';
import { activeRecords, recordText } from '../packages/theme/src/scripts/data-terminal/model.js';
import { atlasContext } from '../packages/theme/src/scripts/data-terminal/atlas/model.js';
test('all 62 public entries and every declared reading stage localize in nine languages without changing identities', async () => {
  const { topics, records, knowledge } = await demoDlData();
  const ids = new Set(topics.flatMap((topic) => topic.recordIds));
  assert.equal(ids.size, 62);
  for (const locale of ['en', 'zh', 'zh-hant', 'ja', 'ko', 'de', 'es', 'pt-br', 'ru']) {
    const localizedTopics = localizeTopics(topics, locale);
    const localizedKnowledge = localizeKnowledge(knowledge, localizedTopics, locale);
    const localized = localizeRecords(records, locale);
    const publicRecords = activeRecords(
      decorateRecords(localized, localizedTopics, localizedKnowledge)
    );
    assert.equal(publicRecords.length, 62);
    validateKnowledge(
      localized,
      localizedKnowledge.entities,
      localizedKnowledge.relations,
      localizedTopics
    );
    for (const original of records.filter((r) => ids.has(r.recordId))) {
      const display = localized.find((r) => r.recordId === original.recordId);
      assertLocalizedRecord(original, display, locale);
    }
    for (const topic of topics) {
      const display = localizedTopics.find((t) => t.id === topic.id);
      assertTopicTranslations(topic, locale);
      const map = atlasContext(
        publicRecords,
        localizedTopics,
        { category: topic.category },
        localizedKnowledge
      );
      assert.equal(map.nodes.length, topic.recordIds.length);
      assert.deepEqual(display.recordIds, topic.recordIds);
    }
  }
  const chinese = localizeRecords(records, 'zh');
  assert.equal(chinese.find((r) => r.recordId === 'AF-000098').title, '蜂巢');
  assert.deepEqual(chinese.find((r) => r.recordId === 'AF-000098').continuityLabels, ['电影设定']);
  assert.equal(records.find((r) => r.recordId === 'AF-000098').title, 'The Hive');
  assert.equal(
    localizeRecords(records, 'unsupported').find((r) => r.recordId === 'AF-000098').title,
    'The Hive'
  );
});

test('title conventions keep recognizable originals, established translations and concise nonduplicated labels', () => {
  const paper = {
    title: 'Attention Is All You Need',
    titleDisplay: 'original-first',
    translations: {
      zh: { title: '注意力就是你所需要的全部' },
      de: { title: 'Aufmerksamkeit ist alles, was man braucht' },
    },
  };
  assert.equal(
    recordDisplayTitle(paper, 'zh'),
    'Attention Is All You Need（注意力就是你所需要的全部）'
  );
  assert.equal(
    recordDisplayTitle(paper, 'de'),
    'Attention Is All You Need (Aufmerksamkeit ist alles, was man braucht)'
  );
  assert.equal(recordDisplayTitle(paper, 'en'), paper.title);
  assert.equal(recordDisplayTitle(paper, 'unknown'), paper.title);
  assert.equal(
    recordDisplayTitle(
      { title: 'Neuromancer', translations: { zh: { title: '神经漫游者' } } },
      'zh'
    ),
    '神经漫游者'
  );
  assert.equal(
    recordDisplayTitle(
      {
        title: 'Simulacron-3',
        titleDisplay: 'original-first',
        translations: { de: { title: 'Simulacron-3' } },
      },
      'de'
    ),
    'Simulacron-3'
  );
  const longTitle = {
    title:
      'The Perceptron: A Probabilistic Model for Information Storage and Organization in the Brain',
    shortTitle: 'The Perceptron',
    titleDisplay: 'original-first',
    translations: { zh: { title: '感知机' } },
  };
  const [display] = localizeRecords([longTitle], 'zh');
  assert.equal(display.title, 'The Perceptron（感知机）');
  assert.equal(display.originalTitle, longTitle.title);
});

function assertLocalizedRecord(original, display, locale) {
  assert.equal(display.originalTitle, original.title);
  assert.equal(display.sourceUrl, original.sourceUrl);
  assert.deepEqual(display.continuity, original.continuity);
  if (locale === 'en') {
    assert.equal(display.title, original.title);
  } else {
    assert.ok(display.title.includes(original.translations[locale].title));
    if (original.titleDisplay === 'original-first') {
      assert.ok(display.title.includes(original.shortTitle || original.title));
    } else {
      assert.equal(display.title, original.translations[locale].title);
    }
  }
  assert.ok(display.title?.trim());
  assert.ok(recordText(display).includes(original.title));
}

function assertTopicTranslations(topic, locale) {
  if (locale === 'en') {
    return;
  }
  assert.ok(topic.translations[locale].title);
  for (const view of topic.views) {
    for (const stage of view.stages || []) {
      assert.ok(topic.translations[locale].stageTitles[stage.title]);
    }
  }
}
