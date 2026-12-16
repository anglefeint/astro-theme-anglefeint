import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  readdir,
  access,
  rm,
  realpath,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { parse } from 'node-html-parser';
import {
  prepareTemplateMedia,
  checkGeneratedFragments,
  checkCustomizedOutput,
} from './lib/template-output.mjs';
import { checkFragmentNavigation } from './lib/template-pages.mjs';
import { checkTemplatePages } from './lib/template-pages.mjs';
import { createTemplateCommands } from './template-commands.mjs';
import { checkReadmeLinks } from './check-readme-links.mjs';
import { checkStarterGuidance } from './check-starter-guidance.mjs';
import { articleAlternateFixtures, checkArticleAlternates } from './check-article-alternates.mjs';
import { auditDependencies } from './audit-dependencies.mjs';

const root = process.cwd();
const npmCli = process.env.npm_execpath;
assert(npmCli, 'Run via npm run check:template');
const pm = process.argv.includes('--pnpm') ? 'pnpm' : 'npm';
const upgradeFrom = process.argv
  .find((arg) => arg.startsWith('--upgrade-from='))
  ?.slice('--upgrade-from='.length);
if (upgradeFrom) {
  assert.equal(
    pm,
    'npm',
    'This historical npx fixture uses npm. Use check:manager-upgrade for other managers.'
  );
  assert.match(upgradeFrom, /^\d+\.\d+\.\d+$/);
}
const parent = await realpath(tmpdir());
const temporary = await mkdtemp(path.join(parent, 'anglefeint-template-'));
const project = path.join(temporary, 'site');
// Playwright clears its own output directory on startup; keep command evidence separate.
const evidence = path.join(root, 'acceptance-results', `template-${pm}-${Date.now()}`);
await mkdir(evidence, { recursive: true });
const results = [];
const scripts = new Set();
const env = {
  ...process.env,
  // create-astro may silently reuse a cached archive when its download fails.
  // A fresh cache makes remote acceptance fail instead of testing an old starter.
  XDG_CACHE_HOME: path.join(temporary, 'cache'),
  ANGLEFEINT_LOCALES: '',
  NODE_OPTIONS: '',
  NODE_PATH: '',
  PUBLIC_SITE_URL: '',
};
// Host-specific site identity must not contaminate a clean consumer install.
for (const key of Object.keys(env)) {
  if (key.startsWith('PUBLIC_SITE_')) {
    delete env[key];
  }
}

const { command, run, server } = createTemplateCommands({
  pm,
  project,
  npmCli,
  env,
  evidence,
  results,
  scripts,
});
function file(name) {
  return path.join(project, name);
}
function read(name) {
  return readFile(file(name), 'utf8');
}
function config(value) {
  return `import { defineThemeConfig } from '@anglefeint/astro-theme/config';\nexport { normalizeI18nConfig } from '@anglefeint/astro-theme/config';\nexport { DEFAULT_ABOUT_CONFIG } from '@anglefeint/astro-theme/config';\nexport const THEME_CONFIG = defineThemeConfig(${JSON.stringify(value)});\n`;
}
let passed = false;

async function userFileHashes() {
  const names = [];
  for (const folder of ['src', 'public']) {
    for (const entry of await readdir(file(folder), { recursive: true, withFileTypes: true })) {
      if (entry.isFile()) {
        names.push(path.join(entry.parentPath, entry.name));
      }
    }
  }
  names.push(...['.env', 'astro.config.mjs', 'tsconfig.json', 'README.md'].map(file));
  return Promise.all(
    names.sort().map(async (name) => [
      path.relative(project, name),
      createHash('sha256')
        .update(await readFile(name))
        .digest('hex'),
    ])
  );
}

async function locales(slug, expected) {
  const found = [];
  for (const locale of await readdir(file('src/content/blog'))) {
    try {
      await access(file(`src/content/blog/${locale}/${slug}.md`));
      found.push(locale);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }
  assert.deepEqual(found.sort(), [...expected].sort(), slug);
}

function browserCheck(base, customized = false) {
  return checkTemplatePages(base, customized, { evidence, results });
}

try {
  await command(
    [
      'create',
      'astro@latest',
      '--',
      'site',
      '--template',
      'anglefeint/astro-theme-anglefeint#starter',
      '--yes',
      '--no-install',
      '--no-ai',
      '--no-git',
    ],
    { cwd: temporary, npm: true }
  );
  if (upgradeFrom) {
    const initial = JSON.parse(await read('package.json'));
    initial.dependencies['@anglefeint/astro-theme'] = upgradeFrom;
    await writeFile(file('package.json'), JSON.stringify(initial, null, 2));
  }
  // A fresh --no-install test fixture has no owner data. Model selecting
  // pnpm before first install without passing two locks to the upgrader.
  if (pm === 'pnpm') {
    await rm(file('package-lock.json'), { force: true });
  }
  await command(['install']);
  const managerVersion = (await command(['--version'])).trim();
  const pkg = JSON.parse(await read('package.json'));
  assert.deepEqual(
    Object.keys(pkg.dependencies).sort(),
    ['@anglefeint/astro-theme', 'astro'],
    'Public starter must keep build integrations package-owned'
  );
  await checkStarterGuidance(project);
  results.push({
    check: 'consumer AI entries, commands and local document references',
    status: 'passed',
  });
  const version = JSON.parse(
    await read('node_modules/@anglefeint/astro-theme/package.json')
  ).version;
  results.push({
    themeVersion: version,
    node: process.version,
    packageManager: pm,
    managerVersion,
  });
  await checkReadmeLinks(project, [
    'README.md',
    'README.zh-CN.md',
    'README.ja.md',
    'README.ko.md',
    'README.es.md',
    'README.pt-BR.md',
    'README.de.md',
    'README.ru.md',
    'README.zh-Hant.md',
  ]);
  const audit = auditDependencies(project, env);
  results.push({
    audit: 'policy passed',
    reportedVulnerabilities: audit.metadata.vulnerabilities.total,
  });
  for (const name of ['new-post', 'new-page']) {
    assert.match(await run(name, ['--help']), /Usage:/i);
  }
  await run('new-post', ['default-locales']);
  await locales('default-locales', ['en', 'zh', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru', 'zh-hant']);
  for (const [slug, args, overrides, expected] of [
    ['explicit-locales', ['--locales', 'en,fr'], {}, ['en', 'fr']],
    ['environment-locales', [], { ANGLEFEINT_LOCALES: 'en,fr' }, ['en', 'fr']],
    ['priority-locales', ['--locales', 'zh'], { ANGLEFEINT_LOCALES: 'en,fr' }, ['zh']],
  ]) {
    await run('new-post', [slug, ...args], { overrides });
    await locales(slug, expected);
  }
  const article = 'src/content/blog/en/default-locales.md';
  const originalArticle =
    (await read(article)) + '\n## Acceptance heading\n\nUser content sentinel\n';
  await writeFile(file(article), originalArticle);
  await run('new-post', ['default-locales']);
  assert.equal(await read(article), originalArticle);
  const routes = ['en', 'zh', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru', 'zh-hant'].flatMap(
    (locale) => [`/${locale}/`, `/${locale}/blog/default-locales/`]
  );
  for (const [slug, locales] of articleAlternateFixtures) {
    await run('new-post', [slug, '--locales', locales.join(',')]);
  }
  for (const theme of ['base', 'ai', 'cyber', 'hacker', 'matrix']) {
    await run('new-page', [`projects-${theme}`, '--theme', theme]);
    for (const locale of ['en', 'zh', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru', 'zh-hant']) {
      routes.push(`/${locale}/projects-${theme}/`);
    }
  }
  await run('new-page', ['projects/labs']);
  routes.push('/en/projects/labs/');
  const pageBefore = await read('src/pages/[lang]/projects-base.astro');
  await run('new-page', ['projects-base'], { reject: true });
  assert.equal(await read('src/pages/[lang]/projects-base.astro'), pageBefore);
  for (const name of ['new-post', 'new-page']) {
    await run(name, ['INVALID_name'], { reject: true });
  }
  await run('new-page', ['bad-theme', '--theme', 'unknown'], { reject: true });
  await command(['exec', '--no', '--', 'anglefeint-new-post', 'direct-post', '--locales', 'en'], {
    npm: true,
  });
  await command(['exec', '--no', '--', 'anglefeint-new-page', 'direct-page', '--theme', 'matrix'], {
    npm: true,
  });
  assert.equal(pkg.anglefeint?.projectSchema, 1);
  const oldConfig = await read('src/site.config.ts');
  await command(['update', '@anglefeint/astro-theme']);
  await command(['install']);
  assert.equal(await read('src/site.config.ts'), oldConfig);
  assert.equal(await read(article), originalArticle);
  for (const name of ['check:no-build', 'check', 'doctor', 'build']) {
    await run(name);
  }
  await run('upgrade', ['--check']);
  await checkArticleAlternates(project, 'en');
  results.push({ check: 'partial translation SEO and language menus', status: 'passed' });
  await run('astro', ['--version']);
  for (const locale of ['en', 'zh', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru', 'zh-hant']) {
    const about = parse(await read(`dist/${locale}/about/index.html`));
    const directory = about.querySelector('.about-navigation');
    assert.equal(directory.querySelectorAll('a').length, 5);
    assert.equal(directory.querySelector('.hacker-sidebar'), null);
    assert.equal(about.querySelectorAll('.hacker-sidebar').length, 1);
    assert.equal(about.querySelectorAll('[data-about-action]').length, 3);
    assert(about.querySelector('.hacker-sidebar [data-about-open]'));
    assert(about.querySelector('[data-about-restore]'));
    for (const link of directory.querySelectorAll('a')) {
      assert(about.querySelector(link.getAttribute('href')));
    }
    assert.equal(
      about.querySelector('.frontier-contact').getAttribute('href'),
      `/${locale}/about/#contact`
    );
    const index = await read(`dist/${locale}/llms.txt`);
    assert.equal(index.charCodeAt(0), 0xfeff);
    assert(index.includes(`/${locale}/blog/default-locales/index.md`));
    assert(
      (await read(`dist/${locale}/blog/default-locales/index.md`)).includes(`language: "${locale}"`)
    );
  }
  assert((await read('dist/en/blog/default-locales/index.md')).includes('User content sentinel'));
  results.push({
    check: 'published package generates nine-language Markdown/indexes from remote starter',
    status: 'passed',
  });
  await server('dev', routes);
  await server('preview', routes, (base) => browserCheck(base));

  await writeFile(
    file('src/site.config.ts'),
    config({
      aiReadableContent: {
        notes: 'Acceptance global policy. [About](en/about/)',
        links: [{ label: 'Public resource', href: 'https://example.org/' }],
      },
      site: {
        title: 'Acceptance site',
        url: 'https://config.example',
        author: 'Acceptance author',
      },
      i18n: {
        locales: {
          en: {
            site: { hero: 'Acceptance hero', homeTitle: 'Acceptance home heading' },
            messages: { home: { transmission: 'Acceptance shared signal' } },
          },
          zh: {
            aiReadableContent: { notes: '验收引用说明。', links: [] },
            meta: { label: '测试中文' },
            site: { homeTitle: '验收中文首页' },
            messages: { home: { transmission: '验收中文信号' } },
          },
          ja: { meta: { enabled: false } },
          ko: { meta: { enabled: false } },
          es: { meta: { enabled: false } },
          'pt-br': { meta: { enabled: false } },
          de: { meta: { enabled: false } },
          ru: { meta: { enabled: false } },
          'zh-hant': { meta: { enabled: false } },
        },
      },
      theme: {
        footer: { showCredits: false },
        homeLatestCount: 1,
        blogPageSize: 2,
        enableAboutPage: false,
        search: { enabled: false },
        tags: { enabled: false },
        toc: { enabled: false },
        socialImage: { enabled: false },
        effects: { enableRedQueen: false },
        music: { enabled: true, tracks: [{ title: 'Acceptance tone', src: '/music/tone.wav' }] },
        fragments: { enabled: true, pageSize: 2, comments: { enabled: false } },
      },
    })
  );
  await run('new-post', ['configured-locales']);
  await locales('configured-locales', ['en', 'zh']);
  const originalFragment = await prepareTemplateMedia(file);
  if (pm === 'npm') {
    const before = await userFileHashes();
    const upgradeOutput = await command(
      ['exec', '--yes', '--', '@anglefeint/astro-theme@latest', 'upgrade'],
      {
        npm: true,
      }
    );
    assert.deepEqual(
      await userFileHashes(),
      before,
      'Published npx upgrade must preserve personalized source/config/media/docs'
    );
    const target = upgradeOutput.match(/Anglefeint \S+ -> (\S+); project schema/)?.[1];
    assert(target, 'The published CLI must report its resolved upgrade target');
    assert.equal(
      JSON.parse(await read('node_modules/@anglefeint/astro-theme/package.json')).version,
      target
    );
    assert.equal(
      JSON.parse(await read('package.json')).dependencies['@anglefeint/astro-theme'],
      target
    );
    results.push({
      check: 'real published npx upgrade on customized remote starter',
      status: 'passed',
      fromVersion: version,
      toVersion: target,
      preservedFiles: before.length,
    });
  }
  await checkGeneratedFragments({ run, file, read, results }, originalFragment);
  await run('build');
  await checkCustomizedOutput({ file, read, results });
  await server('preview', ['/en/', '/zh/', '/en/fragments/2/'], async (base) => {
    await browserCheck(base, true);
    await checkFragmentNavigation(base);
  });
  results.push({
    check:
      'published opt-in fragments, versioned index, stable root link and shared pagination with comments off',
    status: 'passed',
  });
  assert.deepEqual(
    Object.keys(pkg.scripts).filter((name) => !scripts.has(name)),
    [],
    'every consumer script must be exercised'
  );
  passed = true;
} catch (error) {
  results.push({ status: 'failed', error: error.stack });
  throw error;
} finally {
  await writeFile(
    path.join(evidence, 'report.json'),
    JSON.stringify(
      { passed, pm, node: process.version, project, scripts: [...scripts], results },
      null,
      2
    )
  );
  console.log(`Evidence: ${evidence}`);
  if (passed) {
    assert.equal(path.dirname(temporary), parent);
    assert(path.basename(temporary).startsWith('anglefeint-template-'));
    await rm(temporary, { recursive: true, force: true });
  } else {
    console.error(`Failed project retained: ${project}`);
  }
}
