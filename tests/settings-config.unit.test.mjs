import { expandTopics } from '../packages/theme/src/project/dl-topics.mjs';
import { validateDlDataRecords } from '../packages/theme/src/scripts/data-terminal/model.js';
import {
  validateKnowledge,
  decorateRecords,
} from '../packages/theme/src/scripts/data-terminal/atlas/knowledge.js';
import { validateAtlas } from '../packages/theme/src/scripts/data-terminal/atlas/model.js';
import { resolveDataMenu } from '../packages/theme/src/scripts/data-terminal/menu.js';
import { localizeTopics } from '../packages/theme/src/scripts/data-terminal/i18n/topics.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { starterSettings } from './fixtures/project-runtime.mjs';
import {
  loadProjectModule,
  loadProjectLocales,
} from '../packages/theme/src/scaffold/project-config.mjs';

test('distributed settings resolve defaults, imports and edits', async (t) => {
  const root = await starterSettings(t);
  const entry = path.join(root, 'src/site.config.ts');
  const initial = await loadProjectModule(entry);
  verifyTopics(initial);
  // Plain JS and JSON are normal imports, not a second configuration system.
  await writeFile(path.join(root, 'package.json'), '{"type":"module"}');
  await writeFile(
    path.join(root, 'src/settings/identity.js'),
    "export const identity = { title: 'Personal Blog', author: 'Owner', url: 'https://owner.example' };\n"
  );
  await writeFile(
    path.join(root, 'src/settings/site.ts'),
    "import { identity } from './identity.js'; export const site = identity; export const analytics = {googleAnalyticsId: ''};\n"
  );
  await writeFile(
    path.join(root, 'src/settings/playlist.json'),
    '[{"title":"My track","src":"/music/personal.mp3"}]'
  );
  await writeFile(
    path.join(root, 'src/settings/music.ts'),
    "import tracks from './playlist.json'; export const music = {enabled:true,tracks};\n"
  );
  await writeFile(
    path.join(root, 'src/settings/locales/zh-hant.json'),
    JSON.stringify({ site: { homeTitle: '我的站點' }, about: { sections: { who: '我的介紹' } } })
  );
  await writeFile(
    path.join(root, 'src/settings/locales/ja.json'),
    JSON.stringify({ meta: { enabled: false } })
  );
  const changed = (await loadProjectModule(entry)).THEME_CONFIG;
  assert.equal(changed.site.title, 'Personal Blog');
  assert.equal(changed.site.author, 'Owner');
  assert.equal(changed.theme.music.tracks[0].src, '/music/personal.mp3');
  assert.equal(changed.i18n.locales['zh-hant'].about.sections.who, '我的介紹');
  assert.equal(changed.i18n.locales['zh-hant'].site.homeTitle, '我的站點');
  assert.ok(!(await loadProjectLocales(root)).includes('ja'));
  assert.notEqual(initial.THEME_CONFIG.site.title, changed.site.title);
});

function verifyTopics(initial) {
  const { dlData } = initial.THEME_CONFIG.theme;
  assert.ok(dlData.topics.every((topic) => topic.records.length));
  assert.equal(dlData.defaultTopic, dlData.topics[0].id);
  for (const selected of [
    dlData.topics,
    ...dlData.topics.map((topic) => [topic]),
    [...dlData.topics].reverse(),
    [],
  ]) {
    const config = initial.defineThemeConfig({ theme: { dlData: { topics: selected } } }).theme
      .dlData;
    const {
      atlas,
      records,
      knowledge: [knowledge],
    } = expandTopics(config.topics);
    validateDlDataRecords(records);
    validateKnowledge(records, knowledge.entities, knowledge.relations, atlas);
    validateAtlas(atlas, decorateRecords(records, atlas, knowledge));
    const tree = resolveDataMenu(
      config.topics,
      localizeTopics(atlas, 'zh-hant'),
      records,
      'zh-hant'
    );
    assert.deepEqual(
      tree.map((node) => node.title),
      selected.map((t) => t.translations['zh-hant'].title)
    );
    assert.equal(config.defaultTopic, selected[0]?.id ?? '');
  }
}
