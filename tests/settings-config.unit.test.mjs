import { expandTopics } from '../packages/theme/src/project/dl-topics.mjs';
import { validateDlDataRecords } from '../packages/theme/src/scripts/data-terminal/model.js';
import {
  validateKnowledge,
  decorateRecords,
} from '../packages/theme/src/scripts/data-terminal/atlas/knowledge.js';
import { validateAtlas } from '../packages/theme/src/scripts/data-terminal/atlas/model.js';
import { resolveDataMenu } from '../packages/theme/src/scripts/data-terminal/menu.js';
import { localizeTopics } from '../packages/theme/src/scripts/data-terminal/i18n/topics.js';
import process from 'node:process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { STARTER_SETTINGS_FILES, starterSourcePath } from '../scripts/starter-manifest.mjs';
import {
  loadProjectModule,
  loadProjectLocales,
} from '../packages/theme/src/scaffold/project-config.mjs';

test('distributed settings resolve defaults, imports and edits while legacy inline configuration still works', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint personal settings '));
  try {
    for (const file of ['src/site.config.ts', ...STARTER_SETTINGS_FILES]) {
      const destination = path.join(root, file);
      await mkdir(path.dirname(destination), { recursive: true });
      await cp(starterSourcePath(file), destination);
    }
    await symlink(
      path.resolve('node_modules'),
      path.join(root, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir'
    );
    const entry = path.join(root, 'src/site.config.ts');
    const initial = await loadProjectModule(entry);
    const { dlData } = initial.THEME_CONFIG.theme;
    assert.deepEqual(
      dlData.topics.map((topic) => topic.title),
      [
        'The Evolution of Artificial Intelligence',
        'Cypherpunk',
        'Evolution of Cyberpunk',
        'Communist Espionage',
      ]
    );
    assert.equal(dlData.topics.flatMap((topic) => topic.records).length, 45);
    assert.equal(dlData.defaultTopic, dlData.topics[0].id);
    assert.equal(dlData.unlisted, undefined);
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
      const tree = resolveDataMenu(config.menu, localizeTopics(atlas, 'zh'), records, 'zh');
      assert.deepEqual(
        tree.map((node) => node.title),
        selected.map((t) => t.translations.zh.title)
      );
      assert.equal(config.defaultTopic, selected[0]?.id ?? '');
    }
    const defaults = initial.defineThemeConfig({
      analytics: { googleAnalyticsId: '' },
      site: { webMcp: { enabled: true }, ard: { enabled: true } },
    });
    assert.deepEqual(initial.THEME_CONFIG, { ...defaults, theme: { ...defaults.theme, dlData } });
    assert.equal(initial.THEME_CONFIG.theme.comments.enabled, false);
    assert.equal(initial.THEME_CONFIG.theme.music.enabled, false);
    assert.deepEqual((await loadProjectLocales(root)).sort(), [
      'de',
      'en',
      'es',
      'ja',
      'ko',
      'pt-br',
      'ru',
      'zh',
      'zh-hant',
    ]);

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
      path.join(root, 'src/settings/locales/zh.ts'),
      "export const zh = {site:{homeTitle:'我的站点'},about:{sections:{who:'我的介绍'}}};\n"
    );
    await writeFile(
      path.join(root, 'src/settings/locales/ja.ts'),
      'export const ja = {meta:{enabled:false}};\n'
    );
    const changed = (await loadProjectModule(entry)).THEME_CONFIG;
    assert.equal(changed.site.title, 'Personal Blog');
    assert.equal(changed.site.author, 'Owner');
    assert.equal(changed.theme.music.tracks[0].src, '/music/personal.mp3');
    assert.equal(changed.i18n.locales.zh.about.sections.who, '我的介绍');
    assert.equal(changed.i18n.locales.zh.site.homeTitle, '我的站点');
    assert.ok(!(await loadProjectLocales(root)).includes('ja'));
    assert.equal(initial.THEME_CONFIG.site.title, 'My Blog');

    const before = await readFile(path.join(root, 'src/settings/music.ts'), 'utf8');
    await writeFile(
      entry,
      "import {defineThemeConfig} from '@anglefeint/astro-theme/config'; export const THEME_CONFIG = defineThemeConfig({site:{title:'Legacy inline'},theme:{enableAboutPage:false}});\n"
    );
    const legacy = (await loadProjectModule(entry)).THEME_CONFIG;
    assert.equal(legacy.site.title, 'Legacy inline');
    assert.equal(legacy.theme.enableAboutPage, false);
    assert.equal(legacy.theme.music.enabled, false);
    assert.equal(await readFile(path.join(root, 'src/settings/music.ts'), 'utf8'), before);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
