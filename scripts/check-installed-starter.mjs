import assert from 'node:assert/strict';

import { inspectIntegrationProject } from '../packages/theme/src/scaffold/upgrade.mjs';
import { execFile } from 'node:child_process';
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { buildStarterPackage } from './starter-package.mjs';
import {
  STARTER_MANAGED_FILES,
  STARTER_OBSOLETE_FILES,
  starterSourcePath,
} from './starter-manifest.mjs';
import { checkReadmeLinks } from './check-readme-links.mjs';
import { checkStarterGuidance } from './check-starter-guidance.mjs';
import { articleAlternateFixtures } from './check-article-alternates.mjs';
import { auditDependencies } from './audit-dependencies.mjs';
import sharp from 'sharp';

import { buildSettings } from './lib/installed-settings.mjs';
import { checkInstalledOutput } from './check-installed-output.mjs';
const exec = promisify(execFile);
const root = process.cwd();
const options = new Set(process.argv.slice(2));
for (const option of options) {
  if (!['--audit', '--build', '--smoke-build'].includes(option)) {
    throw new Error('Unknown installed validation option: ' + option);
  }
}
const fullMatrix = options.has('--build');
const smokeBuild = options.has('--smoke-build');
if (fullMatrix && smokeBuild) {
  throw new Error('Choose --build or --smoke-build, not both.');
}
const npmCli = process.env.npm_execpath;
if (!npmCli) {
  throw new Error('Run via npm run check:installed.');
}
const temp = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-installed-'));
assert.equal(path.dirname(temp), os.tmpdir());
assert.ok(path.basename(temp).startsWith('anglefeint-installed-'));
const project = path.join(temp, 'user project');

function run(cmd, args, cwd = project) {
  return exec(cmd, args, {
    cwd,
    maxBuffer: 30 * 1024 * 1024,
    env: { ...process.env, ANGLEFEINT_LOCALES: '', NODE_PATH: '', NODE_OPTIONS: '' },
  });
}
function npm(args, cwd = project) {
  return run(process.execPath, [npmCli, ...args], cwd);
}
function read(file) {
  return readFile(path.join(project, file), 'utf8');
}
function config(overrides) {
  return `import { defineThemeConfig } from '@anglefeint/astro-theme/config';
export { normalizeI18nConfig } from '@anglefeint/astro-theme/config';
export { DEFAULT_ABOUT_CONFIG } from '@anglefeint/astro-theme/config';
export const THEME_CONFIG = defineThemeConfig(${JSON.stringify(overrides)});`;
}
function setConfig(overrides) {
  return writeFile(path.join(project, 'src/site.config.ts'), config(overrides));
}
try {
  await mkdir(project);
  const archive = path.join(temp, 'starter.tar');
  await run('git', ['archive', '--format=tar', `--output=${archive}`, 'starter'], root);
  await run('tar', ['-xf', archive, '-C', project]);

  for (const file of STARTER_MANAGED_FILES) {
    await mkdir(path.dirname(path.join(project, file)), { recursive: true });
    await cp(path.join(root, starterSourcePath(file)), path.join(project, file));
  }
  for (const file of STARTER_OBSOLETE_FILES) {
    await rm(path.join(project, file), { force: true });
  }
  for (const file of [
    'src/pages/index.astro',
    'src/pages/[lang]/about.astro',
    'src/site.config.defaults.ts',
    'src/config/theme.ts',
    'src/i18n/runtime.ts',
    'scripts/sync-adapters.mjs',
  ]) {
    await assert.rejects(read(file), { code: 'ENOENT' }, `Thin starter must not copy ${file}`);
  }
  assert.equal(
    await read('src/site.config.ts'),
    await readFile(path.join(root, starterSourcePath('src/site.config.ts')), 'utf8')
  );
  const oldConfig = await read('src/site.config.ts');
  assert.doesNotMatch(await read('src/site.config.ts'), /demo\.anglefeint\.com/);
  await checkReadmeLinks(
    project,
    STARTER_MANAGED_FILES.filter((name) => /^README.*\.md$/.test(name))
  );
  const source = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  const packed = JSON.parse(
    (
      await npm(
        ['pack', '--workspace', '@anglefeint/astro-theme', '--json', '--pack-destination', temp],
        root
      )
    ).stdout
  );
  const tarball = path.join(temp, packed[0].filename);
  const pkg = buildStarterPackage(
    source,
    JSON.parse(await read('package.json')),
    `file:${tarball.replaceAll('\\', '/')}`
  );
  await writeFile(path.join(project, 'package.json'), JSON.stringify(pkg, null, 2));
  await checkStarterGuidance(project);
  await rm(path.join(project, 'package-lock.json'), { force: true });
  console.log('Installing packed theme into an independent starter (no workspace links)...');
  await npm(['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline']);
  if (process.argv.includes('--audit')) {
    auditDependencies(project);
  }
  assert.equal(
    (await lstat(path.join(project, 'node_modules/@anglefeint/astro-theme'))).isSymbolicLink(),
    false
  );
  assert.equal((await inspectIntegrationProject(project)).anglefeint.projectSchema, 1);
  await npm(['exec', '--', 'astro-theme', 'prepare-covers']);
  await npm(['run', 'new-fragment']);
  const fragmentFiles = await readdir(path.join(project, 'src/content/fragments/en'));
  assert.equal(fragmentFiles.length, 1);
  const fragmentBefore = await read(`src/content/fragments/en/${fragmentFiles[0]}`);
  assert.match(fragmentBefore, /^id: '[A-Za-z0-9]{8}'$/m);
  for (const locale of ['en', 'es', 'ja', 'ko', 'zh', 'pt-br', 'de', 'ru', 'zh-hant']) {
    assert.equal((await readdir(path.join(project, 'src/content/fragments', locale))).length, 1);
    assert.equal(await read(`src/content/fragments/${locale}/${fragmentFiles[0]}`), fragmentBefore);
  }
  await npm(['run', 'new-fragment', '--', '--locales', 'en,zh']);
  assert.equal((await readdir(path.join(project, 'src/content/fragments/en'))).length, 2);
  assert.equal((await readdir(path.join(project, 'src/content/fragments/zh'))).length, 2);
  assert.equal(await read(`src/content/fragments/en/${fragmentFiles[0]}`), fragmentBefore);
  await npm(['run', 'new-post', '--', '--help']);
  await npm(['run', 'new-page', '--', '--help']);
  await npm(['run', 'new-post', '--', 'installed-default']);
  for (const locale of ['en', 'es', 'ja', 'ko', 'zh', 'pt-br', 'de', 'ru', 'zh-hant']) {
    assert.match(await read(`src/content/blog/${locale}/installed-default.md`), /pubDate:/);
  }
  const before = await read('src/content/blog/en/installed-default.md');
  await npm(['run', 'new-post', '--', 'installed-default']);
  assert.equal(await read('src/content/blog/en/installed-default.md'), before);
  await npm(['run', 'new-page', '--', 'installed-page', '--theme', 'ai']);
  const pageBefore = await read('src/pages/[lang]/installed-page.astro');
  await assert.rejects(npm(['run', 'new-page', '--', 'installed-page', '--theme', 'ai']));
  assert.equal(await read('src/pages/[lang]/installed-page.astro'), pageBefore);
  await npm(['run', 'check:no-build']);

  await setConfig({
    i18n: {
      defaultLocale: 'fr',
      locales: {
        en: { meta: { enabled: false } },
        es: { meta: { enabled: false } },
        'pt-br': { meta: { enabled: false } },
        de: { meta: { enabled: false } },
        ru: { meta: { enabled: false } },
        'zh-hant': { meta: { enabled: false } },
        ja: { meta: { enabled: false } },
        ko: { meta: { enabled: false } },
        zh: { meta: { enabled: false } },
        fr: { meta: { label: 'French', enabled: false } },
      },
    },
  });
  await npm(['run', 'new-post', '--', 'installed-french']);
  assert.match(await read('src/content/blog/fr/installed-french.md'), /pubDate:/);
  await assert.rejects(read('src/content/blog/en/installed-french.md'), { code: 'ENOENT' });

  await writeFile(
    path.join(project, 'src/site.config.ts'),
    'export const THEME_CONFIG = { broken syntax'
  );
  await assert.rejects(npm(['run', 'new-post', '--', 'invalid-config']), (error) => {
    assert.match(error.stderr, /Cannot load locales/);
    return true;
  });
  for (const locale of await readdir(path.join(project, 'src/content/blog'))) {
    await assert.rejects(read(`src/content/blog/${locale}/invalid-config.md`), { code: 'ENOENT' });
  }
  await npm(['run', 'new-post', '--', 'explicit-locale', '--locales', 'en,fr']);
  assert.match(await read('src/content/blog/fr/explicit-locale.md'), /pubDate:/);
  await assert.rejects(npm(['run', 'new-post', '--', 'unsafe-locale', '--locales', '../outside']));
  await writeFile(path.join(project, 'src/site.config.ts'), oldConfig);
  await npm(['run', 'new-post', '--', 'partial-translation', '--locales', 'zh']);
  for (const [slug, locales] of articleAlternateFixtures) {
    await npm(['run', 'new-post', '--', slug, '--locales', locales.join(',')]);
  }
  await writeFile(
    path.join(project, 'src/content/blog/en/search-excluded.md'),
    '---\ntitle: Search exclusion test\ndescription: Excluded article\npubDate: 2026-01-01\nsearch: false\n---\nThis must not be indexed.\n'
  );

  if (fullMatrix || smokeBuild) {
    await prepareBuildFixtures();
    await checkLocales();
    if (fullMatrix) {
      await checkDisabledFeatures();
      await checkMusicAndFragments(fragmentFiles, fragmentBefore);
    }
  }
  console.log(
    'Installed integration starter CLI, protected-source and requested build checks passed.'
  );
} catch (error) {
  console.error(error.stdout || '');
  console.error(error.stderr || '');
  throw error;
} finally {
  // Only remove the exact temporary directory created above.
  await rm(temp, { recursive: true, force: true });
}

async function prepareBuildFixtures() {
  await writeFile(
    path.join(project, 'src/content/blog/en/guest-author.md'),
    '---\ntitle: Guest author fixture\ndescription: Guest byline\npubDate: 2026-01-01\nauthor: Guest Writer\n---\n## Guest section\n\nGuest text.\n'
  );
  for (const extension of ['md', 'mdx']) {
    await writeFile(
      path.join(project, `src/content/blog/en/math-${extension}.${extension}`),
      '---\ntitle: Math acceptance\ndescription: Plain text math summary\npubDate: 2026-01-01\n---\nInline $C_{saved}$.\n\n$$\n\\frac{a}{b}\n$$\n\nCost \\$50 and \\$100.\n\n`$literal$`\n'
    );
  }
  const customCover = 'public/share-test.jpg';
  await cp(
    path.join(root, 'packages/theme/src/assets/theme/placeholders/theme-placeholder-1.jpg'),
    path.join(project, customCover)
  );
  await cp(
    path.join(project, customCover),
    path.join(project, 'src/content/blog/en/share-test.jpg')
  );
  for (const [slug, ogImage] of [
    ['share-public', '/share-test.jpg'],
    ['share-local', './share-test.jpg'],
  ]) {
    await writeFile(
      path.join(project, `src/content/blog/en/${slug}.md`),
      `---\ntitle: Custom share image\ndescription: Custom image fixture\npubDate: 2026-01-01\nogImage: ${ogImage}\n---\nTest body.\n`
    );
  }
  await writeFile(
    path.join(project, 'src/content/blog/en/tag-special.md'),
    '---\ntitle: Special tag fixture\ndescription: Tag routing fixture\npubDate: 2026-01-01\ntags: ["C++", "C#", "中文", "Astro", "astro", "anglefeint"]\n---\nTag fixture.\n'
  );
  await sharp(path.join(project, customCover))
    .png()
    .toFile(path.join(project, 'public/share-test.png'));
  if (smokeBuild) {
    for (const [id, override] of [
      ['Share001', 'ogImage: /share-test.png'],
      ['Share002', ''],
    ]) {
      await writeFile(
        path.join(project, 'src/content/fragments/en', id + '.md'),
        `---\nid: '${id}'\npubDate: 2026-01-01\ntitle: Share test\n${override}\n---\n![Body only](/share-test.jpg)\n\nBody text.\n`
      );
    }
  }
}
async function checkLocales() {
  for (const locale of smokeBuild ? ['en'] : ['en', 'zh', 'pt-br', 'de', 'ru', 'zh-hant']) {
    const creditedImages = new Map();
    for (const mode of smokeBuild ? ['always'] : ['always', 'never']) {
      await setConfig(buildSettings(locale, mode, smokeBuild));
      console.log(`Building installed starter: default=${locale}, prefix=${mode}`);
      await rm(path.join(project, 'dist'), { recursive: true, force: true });
      await npm(['run', 'build']);

      await checkInstalledOutput(
        { project, root, read },
        { locale, mode, smokeBuild, creditedImages }
      );
    }
  }
}
async function checkDisabledFeatures() {
  await setConfig({
    theme: {
      search: { enabled: false },
      math: { enabled: false },
      tags: { enabled: false },
      socialImage: { enabled: false },
    },
  });
  // Exercise the same real content with parsing and stylesheet delivery disabled.
  // Without math parsing, MDX braces are JavaScript again; use ordinary MDX text.
  await writeFile(
    path.join(project, 'src/content/blog/en/math-mdx.mdx'),
    '---\ntitle: Math disabled\ndescription: Plain text\npubDate: 2026-01-01\n---\n$E = mc^2$\n'
  );
  console.log('Building installed starter with search, tags and math disabled...');
  await npm(['run', 'build']);
  for (const extension of ['md', 'mdx']) {
    const mathHtml = await read(`dist/en/blog/math-${extension}/index.html`);
    assert.doesNotMatch(mathHtml, /anglefeint-math|<mfrac>|href="[^"]*math[^"/]*\.css"/);
  }
  assert.doesNotMatch(await read('dist/en/blog/installed-default/index.html'), /\/_social\//);
  assert.deepEqual(await readdir(path.join(project, 'dist/_social')), ['custom']);
  assert.match(
    await read('dist/en/blog/share-public/index.html'),
    /property="og:image" content="[^"]+\/_social\/custom\/[a-f0-9]{24}\.jpg"/
  );
  await assert.rejects(read('dist/en/tags/index.html'), { code: 'ENOENT' });
  await assert.rejects(read('dist/en/tags/anglefeint/index.html'), { code: 'ENOENT' });
  assert.doesNotMatch(await read('dist/en/blog/index.html'), /class="tag-links/);
  assert.doesNotMatch(await read('dist/en/blog/tag-special/index.html'), /rel="tag"/);
  await assert.rejects(read('dist/pagefind/anglefeint.json'), { code: 'ENOENT' });
  assert.doesNotMatch(await read('dist/en/blog/index.html'), /data-search-open/);
  assert.doesNotMatch(
    await read('dist/en/blog/installed-default/index.html'),
    /data-anglefeint-search/
  );
}
async function checkMusicAndFragments(fragmentFiles, fragmentBefore) {
  await setConfig({
    theme: {
      socialImage: { enabled: false },
      music: { enabled: true, tracks: [{ title: 'Install test', src: '/music/test.mp3' }] },
      fragments: { enabled: true },
    },
  });
  console.log('Building installed starter with optional music enabled...');
  // Same installed build exercises package-owned fragments without copying routes.
  await npm(['run', 'build']);
  const fragmentsHtml = await read('dist/en/fragments/index.html');
  assert.match(fragmentsHtml, /data-fragment-id/);
  const fragmentIndexHref = fragmentsHtml.match(/data-fragment-index="([^"]+)"/)?.[1];
  assert.match(fragmentIndexHref ?? '', /^\/en\/fragments\/index\/[a-f0-9]{16}\.json$/);
  const fragmentIndex = JSON.parse(await read(`dist${fragmentIndexHref}`));
  const fragmentId = fragmentsHtml.match(/data-fragment-id="([^"]+)"/)?.[1];
  assert.equal(fragmentIndex.version, 1);
  assert.equal(fragmentIndex.pages[fragmentId], 1);
  assert.ok(fragmentsHtml.includes(`href="/en/fragments/#${fragmentId}"`));
  assert.doesNotMatch(fragmentsHtml, /data-fragment-comments/);
  assert.match(await read('dist/en/index.html'), /href="\/en\/fragments\/"/);
  assert.equal(await read(`src/content/fragments/en/${fragmentFiles[0]}`), fragmentBefore);
  for (const route of ['en', 'zh', 'en/blog', 'en/about']) {
    const html = await read(`dist/${route}/index.html`);
    assert.match(html, /data-music-deck/);
    assert.match(html, /Install test/);
    const deck = html.match(/<aside\b[^>]*data-music-deck[^>]*>/)?.[0];
    assert.ok(deck, 'Missing music root');
    assert.doesNotMatch(deck, /\bdata-(?:core|storage|mount|view)=/);
    const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(scripts.length, 'Missing bundled script entries');
    for (const asset of scripts.filter((src) => src.startsWith('/_astro/'))) {
      assert.ok((await read(`dist${asset}`)).length > 0);
    }
  }
}
