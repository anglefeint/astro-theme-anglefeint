import test from 'node:test';
import { defineThemeConfig } from '../packages/theme/src/project/defaults.ts';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadProjectLocales } from '../packages/theme/src/scaffold/project-config.mjs';
import { projectRuntime, starterSettings } from './fixtures/project-runtime.mjs';

test('independent sites cannot change each other’s defaults', () => {
  const a = defineThemeConfig({});
  const b = defineThemeConfig({});
  assert.notEqual(a.theme.pagination, b.theme.pagination);
  assert.notEqual(a.theme.dlData.topics, b.theme.dlData.topics);
});

test('only registered languages are published, in site order', () => {
  const locales = { ja: {}, 'zh-hant': {}, en: {} };
  const site = defineThemeConfig({ i18n: { defaultLocale: 'ja', locales } });
  assert.deepEqual(Object.keys(site.i18n.locales), Object.keys(locales));
  assert.equal(site.i18n.locales.ja.meta.label, '日本語');
  assert.equal(site.i18n.locales['zh-hant'].meta.giscus, 'zh-TW');
  assert.throws(() => defineThemeConfig({ i18n: { locales: {} } }), /at least one/);
  assert.throws(() => defineThemeConfig({ i18n: { locales: { ja: {} } } }), /defaultLocale/);
});

test('a new JSON language works alone while unregistered files stay on disk', async (t) => {
  const root = await starterSettings(t);
  const directory = path.join(root, 'src/settings/locales');
  await writeFile(
    path.join(directory, 'fr.json'),
    JSON.stringify({
      meta: { label: 'Français' },
      messages: {
        nav: { menu: 'Navigation' },
        harbor: { all: 'Tous' },
        dataTerminal: { reader: { failed: 'Erreur' } },
      },
    })
  );
  await writeFile(
    path.join(directory, 'index.ts'),
    "import fr from './fr.json'; export const i18n = { defaultLocale: 'fr', locales: {fr} };"
  );
  assert.deepEqual(await loadProjectLocales(root), ['fr']);
  const runtime = await projectRuntime(root)('i18n/runtime.ts');
  assert.deepEqual(runtime.ENABLED_LOCALES, ['fr']);
  const { getMessages } = await projectRuntime(root)('i18n/messages.ts');
  const messages = getMessages('fr');
  assert.equal(messages.nav.menu, 'Navigation');
  assert.equal(messages.harbor.all, 'Tous');
  assert.equal(messages.dataTerminal.reader.failed, 'Erreur');
  assert.equal(messages.nav.home, 'Home');
  await writeFile(
    path.join(directory, 'index.ts'),
    "import ja from './ja.json'; export const i18n = { defaultLocale: 'ja', locales: {ja} };"
  );
  assert.deepEqual(await loadProjectLocales(root), ['ja']);
});

test('real config merge and runtime retain locale, comments and metadata semantics', async (t) => {
  const root = await starterSettings(t);
  const messages = await projectRuntime(root)('i18n/messages.ts');
  assert.ok(messages.getMessages('en').decoderPage.fullTool);
  const entry = path.join(root, 'src/site.config.ts');
  function set(value) {
    return writeFile(
      entry,
      `import { defineThemeConfig } from '@anglefeint/astro-theme/config';
export const THEME_CONFIG = defineThemeConfig(${JSON.stringify(value)});`
    );
  }
  for (const [value, expected] of [
    [{}, true],
    [{ theme: { toc: { enabled: false } } }, false],
  ]) {
    await set(value);
    assert.equal((await projectRuntime(root)('config/theme.ts')).THEME.toc.enabled, expected);
  }
  await verifyLocaleOverrides(root, set, messages);
  await verifyCommentsAndTags(root, set);

  await verifyLocaleLoading(root, entry);
});

async function verifyLocaleOverrides(root, set, messages) {
  await set({ i18n: { defaultLocale: 'fr', locales: { fr: {} } } });
  const futureMessages = await projectRuntime(root)('i18n/messages.ts');
  assert.equal(
    futureMessages.getMessages('fr').decoderPage.fullTool,
    messages.getMessages('en').decoderPage.fullTool
  );
  assert.deepEqual(await loadProjectLocales(root), ['fr']);
  for (const [locales, locale, expected] of [
    [
      { fr: { meta: { label: 'Français' }, site: { homeTitle: ' Jardin numérique ' } } },
      'fr',
      'Jardin numérique',
    ],
    [{ fr: { meta: { label: 'Français' } } }, 'fr', 'Global title'],
    [
      {
        en: { site: { homeTitle: 'English heading' } },
        fr: { meta: { label: 'Français' }, site: { homeTitle: '  ' } },
      },
      'fr',
      'English heading',
    ],
    [
      {
        de: { site: { homeTitle: 'Deutscher Titel' } },
        fr: { meta: { label: 'Français', fallback: ['de'] }, site: { homeTitle: '' } },
      },
      'fr',
      'Deutscher Titel',
    ],
    [
      { fr: { meta: { label: 'Français' }, site: { homeTitle: '<b>Bonjour & bienvenue</b>' } } },
      'fr',
      '<b>Bonjour & bienvenue</b>',
    ],
  ]) {
    await set({ site: { title: 'Global title' }, i18n: { locales: { en: {}, ...locales } } });
    const site = await projectRuntime(root)('config/site.ts');
    assert.equal(site.getHomeTitle(locale), expected);
    assert.equal(site.SITE_TITLE, 'Global title');
  }
}

async function verifyCommentsAndTags(root, set) {
  for (const comments of [
    { enabled: true, mapping: 'specific', term: '' },
    { enabled: true, mapping: 'number', number: '0' },
    { enabled: true, mapping: 'number', number: '1.2' },
  ]) {
    await set({ theme: { comments } });
    await assert.rejects(projectRuntime(root)('config/theme.ts'), /requires/);
  }
  await set({
    theme: {
      comments: {
        enabled: true,
        shareAcrossLocales: true,
        mapping: 'specific',
        strict: '1',
      },
    },
  });
  assert.equal(
    (await projectRuntime(root)('config/theme.ts')).THEME.comments.shareAcrossLocales,
    true
  );
  await set({
    theme: { comments: { enabled: true, shareAcrossLocales: true, mapping: 'pathname' } },
  });
  await assert.rejects(projectRuntime(root)('config/theme.ts'), /shareAcrossLocales requires/);
  await set({ theme: { tags: { enabled: false } } });
  assert.equal((await projectRuntime(root)('config/theme.ts')).THEME.tags.enabled, false);
  await set({ theme: { tags: { enabled: true } } });
  assert.equal((await projectRuntime(root)('config/theme.ts')).THEME.tags.enabled, true);
  await set({ theme: { comments: { enabled: false, mapping: 'specific', term: '' } } });
  assert.equal((await projectRuntime(root)('config/theme.ts')).THEME.comments.enabled, false);
  await set({ theme: { comments: { enabled: true, mapping: 'number', number: '42' } } });
  assert.equal((await projectRuntime(root)('config/theme.ts')).THEME.comments.number, '42');
}

async function verifyLocaleLoading(root, entry) {
  await writeFile(
    path.join(root, 'src/languages.ts'),
    'export const locales = { fr: { meta: { enabled: true } } };'
  );
  await writeFile(
    entry,
    "import { locales } from './languages.ts'; export const THEME_CONFIG = { i18n: { defaultLocale: 'fr', locales } };"
  );
  assert.deepEqual(await loadProjectLocales(root), ['fr']);
  await writeFile(
    entry,
    "export const THEME_CONFIG = { i18n: { locales: { '../outside': { meta: {} } } } };"
  );
  await assert.rejects(loadProjectLocales(root), /Invalid locale/);
  await writeFile(entry, 'invalid TypeScript {');
  await assert.rejects(loadProjectLocales(root), /Cannot load locales/);
}
