import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { projectRuntime } from './fixtures/project-runtime.mjs';
import { promisify } from 'node:util';
import { formatLocalPostDate } from '../packages/theme/src/scaffold/new-post.mjs';

const execFileAsync = promisify(execFile);
const repoRoot = process.cwd();
const cliNewPost = path.join(repoRoot, 'packages/theme/src/cli-new-post.mjs');
const isWindows = process.platform === 'win32';

async function runNode(args, cwd) {
  await execFileAsync('node', args, { cwd });
}

async function linkDirectory(target, linkPath) {
  await symlink(target, linkPath, isWindows ? 'junction' : 'dir');
}

test('new posts use the local calendar date on both sides of midnight', () => {
  assert.equal(formatLocalPostDate(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
  assert.equal(formatLocalPostDate(new Date(2027, 0, 1, 0, 1)), '2027-01-01');
});

test('single-source i18n config drives enabled locales, routing mode, and scaffold output', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-i18n-integration-'));

  try {
    await mkdir(path.join(tempRoot, 'src/assets/blog/default-covers'), { recursive: true });
    await linkDirectory(path.join(repoRoot, 'node_modules'), path.join(tempRoot, 'node_modules'));
    await writeFile(
      path.join(tempRoot, 'src/assets/blog/default-covers/ai-01.webp'),
      'cover',
      'utf8'
    );

    await writeFile(path.join(tempRoot, 'src/site.config.ts'), siteConfig);
    await runNode([cliNewPost, 'integration-post'], tempRoot);

    const runtime = await projectRuntime(tempRoot)('i18n/runtime.ts');
    const messages = await projectRuntime(tempRoot)('i18n/messages.ts');
    const site = await projectRuntime(tempRoot)('config/site.ts');
    const about = await projectRuntime(tempRoot)('config/about.ts');

    assert.deepEqual(runtime.ENABLED_LOCALES, ['en', 'pt-BR']);
    assert.equal(runtime.DEFAULT_LOCALE, 'en');
    assert.equal(runtime.stripLocaleFromPath('/en/blog/', 'en'), '/blog/');
    assert.equal(runtime.stripLocaleFromPath('/enhanced-tools/', 'en'), '/enhanced-tools/');
    assert.equal(runtime.DEFAULT_LOCALE_PREFIX_MODE, 'always');
    assert.equal(runtime.getLocaleLabel('pt-BR'), 'Português (Brasil)');
    assert.equal(runtime.getLocaleHreflang('pt-BR'), 'pt-BR');
    assert.equal(runtime.getLocaleOgLocale('pt-BR'), 'pt_BR');
    assert.equal(runtime.getDefaultLocaleHomePath(), '/en/');
    assert.equal(runtime.shouldRedirectRootToDefaultLocale(), true);
    assert.equal(runtime.shouldRedirectLocalizedDefaultLocaleHome('en'), false);
    assert.equal(runtime.shouldRedirectLocalizedDefaultLocaleHome('pt-BR'), false);
    assert.equal(runtime.alternatePathForLocale('en', '/'), '/en/');
    assert.equal(runtime.alternatePathForLocale('pt-BR', '/'), '/pt-BR/');
    assert.equal(
      runtime.localePath('pt-BR', '/blog/integration-post/'),
      '/pt-BR/blog/integration-post/'
    );

    assert.equal(messages.getMessages('pt-BR').nav.home, 'Inicio');
    assert.equal(messages.getMessages('pt-BR').langLabel, 'Idioma');
    assert.equal(site.getSiteHero('pt-BR'), 'Ola mundo em portugues');
    assert.equal(about.getAboutConfig('en').metaLine, '');
    assert.equal(about.getAboutConfig('pt-BR').metaLine, '$ perfil inicializado | modo: builder');

    const enPost = await readFile(
      path.join(tempRoot, 'src/content/blog/en/integration-post.md'),
      'utf8'
    );
    const ptBrPost = await readFile(
      path.join(tempRoot, 'src/content/blog/pt-BR/integration-post.md'),
      'utf8'
    );
    const disabledLocalePath = path.join(tempRoot, 'src/content/blog/ja/integration-post.md');
    assert.match(enPost, /^title: '.+'/m);
    assert.match(enPost, /Custom body for integration-post/);
    await runNode([cliNewPost, 'explicit-copy', '--locales', 'en'], tempRoot);
    assert.match(
      await readFile(path.join(tempRoot, 'src/content/blog/en/explicit-copy.md'), 'utf8'),
      /Custom body for explicit-copy/
    );
    assert.match(ptBrPost, /^title: '.+'/m);
    assert.doesNotMatch(ptBrPost, /undefined/);
    await assert.rejects(() => readFile(disabledLocalePath, 'utf8'), /ENOENT/);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

const siteConfig = `import { defineThemeConfig } from '@anglefeint/astro-theme/config';
export const THEME_CONFIG = defineThemeConfig({
  i18n: {
    defaultLocale: 'en',
    locales: {
      en: {
        meta: { label: 'English', hreflang: 'en', ogLocale: 'en_US' },
        messages: { scaffold: {body: 'Custom body for {slug}'} },
        about: { metaLine: '' }
      },
      'pt-BR': {
        meta: { label: 'Português (Brasil)', hreflang: 'pt-BR', ogLocale: 'pt_BR', fallback: ['en'] },
        site: { hero: 'Ola mundo em portugues' },
        about: { metaLine: '$ perfil inicializado | modo: builder' },
        messages: { nav: { home: 'Inicio' }, langLabel: 'Idioma' }
      },
      ja: {
        meta: { label: '日本語', hreflang: 'ja', ogLocale: 'ja_JP', fallback: ['en'], enabled: false },
      }
    },
    routing: { defaultLocalePrefix: 'always' }
  },
});
`;
