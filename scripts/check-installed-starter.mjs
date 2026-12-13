import assert from 'node:assert/strict';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';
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
import { articleAlternateFixtures, checkArticleAlternates } from './check-article-alternates.mjs';
import { auditDependencies } from './audit-dependencies.mjs';
import sharp from 'sharp';
import { parse } from 'node-html-parser';
const socialIconNames = [
  'mastodon',
  'twitter',
  'github',
  'youtube',
  'bluesky',
  'linkedin',
  'discord',
  'telegram',
  'instagram',
  'facebook',
  'whatsapp',
  'line',
];

const exec = promisify(execFile);
const root = process.cwd();
const options = new Set(process.argv.slice(2));
for (const option of options)
  if (!['--audit', '--build', '--smoke-build'].includes(option))
    throw new Error('Unknown installed validation option: ' + option);
const fullMatrix = options.has('--build');
const smokeBuild = options.has('--smoke-build');
if (fullMatrix && smokeBuild) throw new Error('Choose --build or --smoke-build, not both.');
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run via npm run check:installed.');
const temp = await mkdtemp(path.join(os.tmpdir(), 'anglefeint-installed-'));
assert.equal(path.dirname(temp), os.tmpdir());
assert.ok(path.basename(temp).startsWith('anglefeint-installed-'));
const project = path.join(temp, 'user project');
const run = (cmd, args, cwd = project) =>
  exec(cmd, args, {
    cwd,
    maxBuffer: 30 * 1024 * 1024,
    env: { ...process.env, ANGLEFEINT_LOCALES: '', NODE_PATH: '', NODE_OPTIONS: '' },
  });
const npm = (args, cwd = project) => run(process.execPath, [npmCli, ...args], cwd);
const read = (file) => readFile(path.join(project, file), 'utf8');
const config = (overrides) => `import { defineThemeConfig } from '@anglefeint/astro-theme/config';
export { normalizeI18nConfig } from '@anglefeint/astro-theme/config';
export { DEFAULT_ABOUT_CONFIG } from '@anglefeint/astro-theme/config';
export const THEME_CONFIG = defineThemeConfig(${JSON.stringify(overrides)});`;
const setConfig = (overrides) =>
  writeFile(path.join(project, 'src/site.config.ts'), config(overrides));

try {
  await mkdir(project);
  const archive = path.join(temp, 'starter.tar');
  await run('git', ['archive', '--format=tar', `--output=${archive}`, 'starter'], root);
  await run('tar', ['-xf', archive, '-C', project]);

  for (const file of STARTER_MANAGED_FILES) {
    await mkdir(path.dirname(path.join(project, file)), { recursive: true });
    await cp(path.join(root, starterSourcePath(file)), path.join(project, file));
  }
  for (const file of STARTER_OBSOLETE_FILES) await rm(path.join(project, file), { force: true });
  for (const file of [
    'src/pages/index.astro',
    'src/pages/[lang]/about.astro',
    'src/site.config.defaults.ts',
    'src/config/theme.ts',
    'src/i18n/runtime.ts',
    'scripts/sync-adapters.mjs',
  ])
    await assert.rejects(read(file), { code: 'ENOENT' }, `Thin starter must not copy ${file}`);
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
  for (const [slug, locales] of articleAlternateFixtures)
    await npm(['run', 'new-post', '--', slug, '--locales', locales.join(',')]);
  await writeFile(
    path.join(project, 'src/content/blog/en/search-excluded.md'),
    '---\ntitle: Search exclusion test\ndescription: Excluded article\npubDate: 2026-01-01\nsearch: false\n---\nThis must not be indexed.\n'
  );

  if (fullMatrix || smokeBuild) {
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
    for (const locale of smokeBuild ? ['en'] : ['en', 'zh', 'pt-br', 'de', 'ru', 'zh-hant']) {
      const creditedImages = new Map();
      for (const mode of smokeBuild ? ['always'] : ['always', 'never']) {
        await setConfig({
          social: {
            links:
              mode === 'always'
                ? [
                    ...socialIconNames.map((icon) => ({
                      href: `https://example.com/${icon}`,
                      label: icon,
                      icon,
                      rel: icon === 'mastodon' && locale === 'en' ? ' ME me\tnofollow ' : undefined,
                    })),
                    {
                      href: 'https://example.com/custom',
                      label: 'Custom social',
                      icon: 'github',
                      iconSrc: '/share-test.png',
                      rel: 'me',
                    },
                    { href: 'https://example.com/text', label: 'Text social', rel: 'nofollow' },
                  ]
                : [],
          },
          analytics: { googleAnalyticsId: mode === 'always' ? 'G-TEST123456' : '' },
          site: {
            description: 'SITE_DESCRIPTION_SENTINEL',
            tagline: 'CUSTOM_FOOTER_SENTINEL',
            ogImage: '/share-test.png',
          },
          i18n: {
            defaultLocale: locale,
            routing: { defaultLocalePrefix: mode },
            locales: {
              en: {
                site: { homeTitle: 'INSTALLED_EN_HEADING' },
                messages: { home: { transmission: 'INSTALLED_SHARED_SIGNAL' } },
                about: {
                  sections: {
                    who: 'ABOUT_LINE_ONE\n\nABOUT_LINE_TWO',
                    signature: 'SIGNATURE_ONE\nSIGNATURE_TWO',
                  },
                },
              },
              zh: {
                site: { homeTitle: '安装版中文标题' },
                messages: {
                  siteDescription: 'CUSTOM_ZH_DESCRIPTION',
                  home: { transmission: '安装版中文信号' },
                },
              },
              fr: {
                meta: { label: 'French', enabled: true },
                site: { homeTitle: '<b>Jardin & numérique</b>' },
              },
            },
          },
          theme: {
            footer: { showCredits: mode === 'always' },
            enableAboutPage: mode === 'always',
            blogPageSize: 2,
            fragments: { enabled: smokeBuild },
          },
        });
        console.log(`Building installed starter: default=${locale}, prefix=${mode}`);
        await rm(path.join(project, 'dist'), { recursive: true, force: true });
        await npm(['run', 'build']);
        if (smokeBuild) {
          const cards = new Map();
          for (const page of [
            'blog/share-public',
            'blog/share-local',
            'fragments/Share001',
            'fragments/Share002',
            'blog',
          ]) {
            const head = parse(await read('dist/en/' + page + '/index.html'));
            const meta = (key) => {
              const tags = head.querySelectorAll(
                `meta[${key.startsWith('og:') ? 'property' : 'name'}="${key}"]`
              );
              assert.equal(tags.length, 1, page + ' ' + key);
              return tags[0].getAttribute('content');
            };
            const image = meta('og:image');
            assert.match(
              image,
              page === 'fragments/Share002'
                ? /\/_social\/[a-f0-9]{24}\.jpg$/
                : /\/_social\/custom\/[a-f0-9]{24}\.jpg$/
            );
            cards.set(page, image);
            const output = await readFile(path.join(project, 'dist', new URL(image).pathname));
            const dimensions = await sharp(output).metadata();
            assert.deepEqual(
              [dimensions.format, dimensions.width, dimensions.height],
              ['jpeg', 1200, 630]
            );
            assert.ok(output.length <= 500_000);
            assert.equal(meta('og:image:secure_url'), image);
            assert.equal(meta('twitter:image'), image);
            assert.equal(meta('og:image:type'), 'image/jpeg');
            assert.equal(meta('og:image:width'), String(dimensions.width));
            assert.equal(meta('og:image:height'), String(dimensions.height));
          }
          assert.equal(cards.get('blog/share-public'), cards.get('blog/share-local'));
          assert.equal(cards.get('fragments/Share001'), cards.get('blog'));
        }
        const guest = parse(await read('dist/en/blog/guest-author/index.html'));
        const backTop = guest.querySelector('[data-back-to-top]');
        assert(backTop, 'installed articles include the shared back-to-top control');
        assert.equal(backTop.getAttribute('data-back-to-top-layout'), 'article');
        assert.equal(backTop.getAttribute('tabindex'), '-1');
        const guestSchema = guest
          .querySelectorAll('script[type="application/ld+json"]')
          .flatMap((node) => JSON.parse(node.textContent))
          .find((item) => item['@type'] === 'BlogPosting');
        assert.equal(
          guest.querySelector('.ai-article-author').textContent.replace(/\s+/g, ' ').trim(),
          'by Guest Writer'
        );
        assert.equal(guest.querySelector('.ai-article-author a'), null);
        assert.equal(guestSchema.author.name, 'Guest Writer');
        assert.equal(guestSchema.author.url, undefined);
        for (const extension of ['md', 'mdx']) {
          const mathHtml = await read(`dist/en/blog/math-${extension}/index.html`);
          assert.match(mathHtml, /anglefeint-math-inline/);
          assert.match(mathHtml, /<mfrac>/);
          assert.match(mathHtml, /data-pagefind-ignore/);
          assert.match(mathHtml, /\$literal\$/);
          assert.match(mathHtml, /Cost \$50 and \$100/);
          assert.match(mathHtml, /href="[^"]*math[^"/]*\.css"/);
        }
        if (mode === 'always') {
          const aboutHtml = await read('dist/en/about/index.html');
          assert(aboutHtml.includes('ABOUT_LINE_ONE\n\nABOUT_LINE_TWO'));
          assert(aboutHtml.includes('SIGNATURE_ONE\nSIGNATURE_TWO'));
          const aboutDoc = parse(aboutHtml);
          assert.equal(aboutDoc.querySelectorAll('[data-about-action]').length, 3);
          assert(aboutDoc.querySelector('#about-reading-window .about-window-bar'));
          assert(aboutDoc.querySelector('.hacker-sidebar [data-about-open]'));
          assert(aboutDoc.querySelector('[data-about-restore]'));
          assert.equal(aboutDoc.querySelector('main [data-about-restore]'), null);
        }
        for (const lang of ['en', 'zh', 'ja', 'ko', 'es', 'pt-br', 'de', 'ru', 'zh-hant']) {
          const listHead = parse(await read(`dist/${lang}/blog/index.html`));
          assert.match(
            new URL(listHead.querySelector('meta[property="og:image"]').getAttribute('content'))
              .pathname,
            /^\/_social\/custom\/[a-f0-9]{24}\.jpg$/
          );
          const html = await read(`dist/${lang}/blog/installed-default/index.html`);
          const articleDoc = parse(html);
          const byline = articleDoc.querySelector('.ai-article-author');
          assert(byline);
          const authorLink = byline.querySelector('a');
          const articleSchema = articleDoc
            .querySelectorAll('script[type="application/ld+json"]')
            .flatMap((node) => JSON.parse(node.textContent))
            .find((item) => item['@type'] === 'BlogPosting');
          if (mode === 'always') {
            assert.equal(authorLink.getAttribute('href'), `/${lang}/about/`);
            assert.equal(authorLink.textContent.trim(), articleSchema.author.name);
            assert.equal(new URL(articleSchema.author.url).pathname, `/${lang}/about/`);
          } else {
            assert.equal(authorLink, null);
            assert.equal(articleSchema.author.url, undefined);
          }
          for (const page of [
            html,
            await read(`dist/${lang}/blog/index.html`),
            await read(`dist/${mode === 'never' && lang === locale ? '' : lang + '/'}index.html`),
            ...(mode === 'always' ? [await read(`dist/${lang}/about/index.html`)] : []),
          ]) {
            assert.equal(
              (page.match(/data-ga-id="G-TEST123456"/g) || []).length,
              mode === 'always' ? 1 : 0
            );
            assert.equal(page.includes('googletagmanager.com'), mode === 'always');
            assert.equal(
              (page.match(/aria-label="Custom social"/g) || []).length,
              mode === 'always' ? 2 : 0
            );
            if (mode === 'always') {
              for (const name of socialIconNames)
                assert.equal((page.match(new RegExp(`aria-label="${name}"`, 'g')) || []).length, 2);
              assert.equal((page.match(/src="\/share-test.png"/g) || []).length, 2);
              assert.equal((page.match(/aria-label="Text social"/g) || []).length, 2);
            }
          }
          const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
          assert(footer?.includes('CUSTOM_FOOTER_SENTINEL'));
          assert.equal(
            footer.includes('href="https://github.com/anglefeint/astro-theme-anglefeint"'),
            mode === 'always'
          );
          assert.equal(footer.includes('href="https://astro.build/"'), mode === 'always');
          const og = html.match(/property="og:image" content="([^"]+)"/)?.[1];
          assert.ok(og && new URL(og).pathname.startsWith('/_social/'));
          const png = await readFile(path.join(project, 'dist', new URL(og).pathname));
          assert.equal(png.subarray(1, 4).toString(), 'PNG');
          assert.equal(png.readUInt32BE(16), 1200);
          assert.equal(png.readUInt32BE(20), 630);
          if (mode === 'always') creditedImages.set(lang, { og, png });
          else {
            const credited = creditedImages.get(lang);
            assert.notEqual(og, credited.og, 'credit toggle must change the generated URL');
            const pixels = (image, region) => sharp(image).extract(region).raw().toBuffer();
            const top = { left: 0, top: 0, width: 1200, height: 490 };
            const credit = { left: 850, top: 520, width: 300, height: 65 };
            assert.deepEqual(await pixels(png, top), await pixels(credited.png, top));
            assert.notDeepEqual(await pixels(png, credit), await pixels(credited.png, credit));
          }
          assert.ok(html.includes(`name="twitter:image" content="${og}"`));
          assert.ok(html.includes(`"image":["${og}"]`));
        }
        assert.match(
          await read('dist/en/blog/share-public/index.html'),
          /property="og:image" content="[^"]+\/_social\/custom\/[a-f0-9]{24}\.jpg"/
        );
        assert.match(
          await read('dist/en/blog/share-local/index.html'),
          /property="og:image" content="[^"]+\/_social\/custom\/[a-f0-9]{24}\.jpg"/
        );
        const searchManifest = JSON.parse(await read('dist/pagefind/anglefeint.json'));
        assert.ok(
          searchManifest.languages.some(
            (l) =>
              l.toLowerCase() ===
              (
                { zh: 'zh-CN', 'pt-br': 'pt-BR', 'zh-hant': 'zh-Hant' }[locale] || locale
              ).toLowerCase()
          )
        );
        assert.match(await read('dist/pagefind/pagefind.js'), /search/);
        assert.doesNotMatch(
          await read('dist/en/blog/search-excluded/index.html'),
          /data-anglefeint-search/
        );
        const tagDirectory = await read(`dist/${locale}/tags/index.html`);
        assert.match(tagDirectory, /anglefeint/);
        assert.doesNotMatch(tagDirectory, /hreflang=/);
        const tagPage = await read(`dist/${locale}/tags/anglefeint/2/index.html`);
        assert.ok(tagPage.includes(`href="/${locale}/tags/anglefeint/"`));
        assert.doesNotMatch(tagPage, /data-anglefeint-search|hreflang=/);
        for (const slug of ['~432b2b', '~4323', '~e4b8ade69687', '~417374726f', 'astro']) {
          assert.match(await read(`dist/en/tags/${slug}/index.html`), /Special tag fixture/);
        }
        assert.ok(
          (await read('dist/fr/tags/index.html')).includes(
            (await loadProjectModule(path.join(root, 'packages/theme/src/i18n/messages.ts')))
              .DEFAULT_MESSAGES[locale].blog.noTags
          )
        );
        assert.match(tagPage, /<option value="\/fr\/tags\/"/);
        assert.doesNotMatch(await read('dist/fr/blog/index.html'), /class="tag-links/);
        const homePath = mode === 'always' ? `${locale}/index.html` : 'index.html';
        const redirectPath = mode === 'always' ? 'index.html' : `${locale}/index.html`;
        const home = await read(`dist/${homePath}`);
        assert.ok(
          home.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1] ===
            (locale === 'zh' ? '安装版中文标题' : 'INSTALLED_EN_HEADING')
        );
        assert.ok(home.includes(locale === 'zh' ? '安装版中文信号' : 'INSTALLED_SHARED_SIGNAL'));
        const customHome = await read('dist/fr/index.html');
        assert.equal(
          customHome.match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1],
          '&lt;b&gt;Jardin &amp; numérique&lt;/b&gt;'
        );
        assert.ok(customHome.includes('INSTALLED_SHARED_SIGNAL'));
        assert.ok(!/<h1\b[^>]*><b>/.test(customHome));
        if (mode === 'always') {
          for (const page of [
            home,
            await read(`dist/${locale}/about/index.html`),
            await read(`dist/${locale}/blog/index.html`),
          ]) {
            for (const [label, expected] of [
              [
                'mastodon',
                locale === 'en' ? 'me nofollow noopener noreferrer' : 'noopener noreferrer',
              ],
              ['github', 'noopener noreferrer'],
              ['Custom social', 'me noopener noreferrer'],
              ['Text social', 'nofollow noopener noreferrer'],
            ]) {
              const anchors = [...page.matchAll(/<a\b[^>]*>/g)]
                .map((match) => match[0])
                .filter((tag) => tag.includes(`aria-label="${label}"`));
              assert.equal(anchors.length, 2, `header/footer ${label}`);
              for (const anchor of anchors) assert.ok(anchor.includes(`rel="${expected}"`), anchor);
            }
          }
        } else {
          assert.doesNotMatch(home, /rel="[^"]*\bme\b/);
        }
        assert.doesNotMatch(home, /data-music-deck|music-deck\.css|music\/controller/);
        const redirect = await read(`dist/${redirectPath}`);
        assert.doesNotMatch(home, /name="robots" content="noindex/);
        assert.ok(!home.includes('content="SITE_DESCRIPTION_SENTINEL"'));
        if (locale === 'zh') assert.ok(home.includes('content="CUSTOM_ZH_DESCRIPTION"'));
        assert.match(redirect, /noindex, follow/);
        assert.match(redirect, /http-equiv="refresh"/);
        const canonical = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
        assert.ok(canonical);
        assert.equal(new URL(canonical).pathname, mode === 'always' ? `/${locale}/` : '/');
        assert.ok(home.includes(`hreflang="x-default" href="${canonical}"`));
        assert.ok(redirect.includes(`rel="canonical" href="${canonical}"`));
        const sitemap = await read('dist/sitemap-0.xml');
        assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
        const excluded = new URL(mode === 'always' ? '/' : `/${locale}/`, canonical).href;
        assert.ok(!sitemap.includes(`<loc>${excluded}</loc>`));
        assert.match(await read(`dist/${locale}/rss.xml`), /<rss/);
        const partial = await read('dist/zh/blog/partial-translation/index.html');
        assert.doesNotMatch(partial, /hreflang="en"/);
        await checkArticleAlternates(project, locale);
        if (mode === 'never')
          await assert.rejects(read(`dist/${locale}/about/index.html`), { code: 'ENOENT' });
      }
    }
    if (fullMatrix) {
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
        for (const asset of scripts.filter((src) => src.startsWith('/_astro/')))
          assert.ok((await read(`dist${asset}`)).length > 0);
      }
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
