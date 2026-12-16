import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import {
  loadProjectLocales,
  loadProjectModule,
} from '../packages/theme/src/scaffold/project-config.mjs';
import { inspectProject } from '../scripts/doctor.mjs';

test('real config merge and adapters retain locale, comments and metadata semantics', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-config-'));
  try {
    await prepareConfig(root);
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
    const messages = await loadProjectModule(path.join(root, 'src/i18n/messages.ts'));
    assert.ok(messages.getMessages('en').decoderPage.fullTool);
    const entry = path.join(root, 'src/site.config.ts');
    function set(value) {
      return writeFile(
        entry,
        `import { defineThemeConfig } from './site.config.defaults.ts';
export { normalizeI18nConfig } from './site.config.runtime.ts';
export { DEFAULT_ABOUT_CONFIG } from './site.config.defaults.ts';
export const THEME_CONFIG = defineThemeConfig(${JSON.stringify(value)});`
      );
    }
    for (const [value, expected] of [
      [{}, true],
      [{ theme: { toc: { enabled: false } } }, false],
    ]) {
      await set(value);
      assert.equal(
        (await loadProjectModule(path.join(root, 'src/config/theme.ts'))).THEME.TOC.ENABLED,
        expected
      );
    }
    await verifyLocaleOverrides(root, set, messages);
    await verifyCommentsAndTags(root, set);

    await verifyLocaleLoading(root, entry);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('doctor reports known migration patterns without rewriting user files', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-doctor-'));
  try {
    const files = {
      'package.json': JSON.stringify({ scripts: { 'new-post': 'node ./scripts/new-post.mjs' } }),
      'astro.config.mjs': "const filter = (path) => { return path !== '/en/' && path !== '/en'; };",
      'src/pages/index.astro':
        'const locale = DEFAULT_LOCALE;\n<HomePage locale={locale} latestPosts={latestPosts} />',
      'src/content/blog/en/custom.md': 'User content must survive.',
    };
    for (const [file, content] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(root, file)), { recursive: true });
      await writeFile(path.join(root, file), content);
    }
    assert.equal((await inspectProject(root)).length, 3);
    for (const [file, content] of Object.entries(files)) {
      assert.equal(await readFile(path.join(root, file), 'utf8'), content);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

async function prepareConfig(root) {
  await mkdir(path.join(root, 'src'));
  for (const file of [
    'site.config.ts',
    'site.config.defaults.ts',
    'site.config.runtime.ts',
    'site.config.schema.ts',
  ]) {
    await cp(path.resolve('src', file), path.join(root, 'src', file));
  }
  await cp(path.resolve('src/config'), path.join(root, 'src/config'), { recursive: true });
  await cp(path.resolve('src/settings'), path.join(root, 'src/settings'), { recursive: true });
  await cp(path.resolve('src/data'), path.join(root, 'src/data'), { recursive: true });
  await cp(path.resolve('src/i18n'), path.join(root, 'src/i18n'), { recursive: true });
  // Resolve the build-time Vite alias explicitly in this standalone Node fixture.
  const messageEntry = path.join(root, 'src/i18n/messages.ts');
  await writeFile(
    messageEntry,
    (await readFile(messageEntry, 'utf8')).replaceAll(
      '@anglefeint/theme-default-i18n',
      path.resolve('packages/theme/src/i18n/messages.ts').split(path.sep).join('/')
    )
  );
  await symlink(
    path.resolve('node_modules'),
    path.join(root, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir'
  );
}

async function verifyLocaleOverrides(root, set, messages) {
  await set({ i18n: { defaultLocale: 'fr', locales: { en: { meta: { enabled: false } } } } });
  const futureMessages = await loadProjectModule(path.join(root, 'src/i18n/messages.ts'));
  assert.equal(
    futureMessages.getMessages('fr').decoderPage.fullTool,
    messages.getMessages('en').decoderPage.fullTool
  );
  assert.deepEqual((await loadProjectLocales(root)).sort(), [
    'de',
    'es',
    'fr',
    'ja',
    'ko',
    'pt-br',
    'ru',
    'zh',
    'zh-hant',
  ]);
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
    await set({ site: { title: 'Global title' }, i18n: { locales } });
    const site = await loadProjectModule(path.join(root, 'src/config/site.ts'));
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
    await assert.rejects(loadProjectModule(path.join(root, 'src/config/theme.ts')), /requires/);
  }
  await set({
    theme: {
      comments: {
        enabled: true,
        shareAcrossLocales: true,
        mapping: 'specific',
        term: '',
        number: '',
        strict: '1',
      },
    },
  });
  assert.equal(
    (await loadProjectModule(path.join(root, 'src/config/theme.ts'))).THEME.COMMENTS
      .SHARE_ACROSS_LOCALES,
    true
  );
  await set({
    theme: { comments: { enabled: true, shareAcrossLocales: true, mapping: 'pathname' } },
  });
  await assert.rejects(
    loadProjectModule(path.join(root, 'src/config/theme.ts')),
    /shareAcrossLocales requires/
  );
  await set({ theme: { tags: { enabled: false } } });
  assert.equal(
    (await loadProjectModule(path.join(root, 'src/config/theme.ts'))).THEME.TAGS.ENABLED,
    false
  );
  await set({ theme: { tags: { enabled: true } } });
  assert.equal(
    (await loadProjectModule(path.join(root, 'src/config/theme.ts'))).THEME.TAGS.ENABLED,
    true
  );
  await set({ theme: { comments: { enabled: false, mapping: 'specific', term: '' } } });
  assert.equal(
    (await loadProjectModule(path.join(root, 'src/config/theme.ts'))).THEME.COMMENTS.ENABLED,
    false
  );
  await set({ theme: { comments: { enabled: true, mapping: 'number', number: '42' } } });
  assert.equal(
    (await loadProjectModule(path.join(root, 'src/config/theme.ts'))).THEME.COMMENTS.NUMBER,
    '42'
  );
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
