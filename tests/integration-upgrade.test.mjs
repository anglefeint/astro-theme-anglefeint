import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import anglefeint, {
  writeTerminalHeaders,
  STANDARD_ROUTES,
  assertNoReservedRoutes,
} from '../packages/theme/src/integration.mjs';
import { upgradeProject } from '../packages/theme/src/scaffold/upgrade.mjs';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';
import { virtualPathUrls } from '../packages/theme/src/scaffold/virtual-paths.mjs';

const { defineThemeConfig } = await loadProjectModule(
  path.resolve('packages/theme/src/project/defaults.ts')
);
const metadata = {
  name: '@anglefeint/astro-theme',
  version: '0.29.0',
  anglefeint: { projectSchema: 1 },
  engines: { node: '>=22.12' },
  peerDependencies: { astro: '^7.3.5' },
};

test('virtual path checking distinguishes inert script/text from actual and encoded links', () => {
  const terminal = {
    cwd: '/root/bash/scripts',
    entries: [{ path: '/root/bash/scripts/about.md' }],
  };
  const inert = `<script type="application/json">{"example":"<a href='/root/bash/scripts/about.md'>text</a>"}</script><p>/root/bash/scripts/about.md</p><a href="/en/about/">About</a>`;
  assert.deepEqual(virtualPathUrls(inert, terminal), []);
  assert.deepEqual(
    virtualPathUrls(inert + '<a href="/%72oot/bash/scripts/about.md">bad</a>', terminal),
    ['/%72oot/bash/scripts/about.md']
  );
  assert.deepEqual(virtualPathUrls('<a href="/en/">Home</a>', { cwd: '/' }), []);
});
async function fixture() {
  const root = await mkdtemp(path.join(tmpdir(), 'anglefeint-upgrader-'));
  const files = {
    'package.json': JSON.stringify({
      anglefeint: { projectSchema: 1 },
      dependencies: { '@anglefeint/astro-theme': '0.27.0' },
      scripts: { doctor: 'astro-theme doctor' },
    }),
    'package-lock.json': '{"old":"lock"}',
    'astro.config.mjs': "import anglefeint from '@anglefeint/astro-theme/integration';",
    'node_modules/astro/package.json': '{"version":"7.4.5"}',
    'node_modules/@anglefeint/astro-theme/package.json': '{"version":"0.27.0"}',
    'src/site.config.ts': "import { site } from './settings/site'; // Personal entry\n",
    'src/settings/site.ts': "export const site = { title: 'My private title' };\n",
    'src/settings/theme.ts': 'export const theme = {search:{enabled:false}};\n',
    'src/settings/music.ts': 'export const music = {enabled:true,tracks:[]};\n',
    'src/settings/locales/zh.ts': "export const zh = {site:{homeTitle:'我的站点'}};\n",
    'src/content/blog/en/personal.md': 'My article',
    'src/data/menu.json': '[{"id":"personal","topicId":"research"}]',
    'src/research/records/paper.md': 'My canonical work',
    'src/research/atlas/topic.json': '{"id":"research"}',
    'src/research/knowledge/links.json': '{"relations":[]}',
    'public/music/my-song.mp3': 'audio bytes',
    'src/assets/photo.png': 'picture bytes',
    'public/_headers': '/custom\n  X-Custom: retained\n',
    'src/pages/projects.astro': '<h1>My custom page</h1>',
  };
  for (const [name, value] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, name)), { recursive: true });
    await writeFile(path.join(root, name), value);
  }
  return { root, files };
}

test('integration registers the existing standard routes and rejects copied route collisions', async () => {
  const { root } = await fixture();
  try {
    const config = {
      root: pathToFileURL(root + path.sep),
      srcDir: pathToFileURL(path.join(root, 'src') + path.sep),
    };
    const injected = [];
    const integration = anglefeint(defineThemeConfig({}))[0];
    await integration.hooks['astro:config:setup']({
      config,
      injectRoute: (route) => injected.push(route),
      updateConfig() {},
    });
    assert.deepEqual(
      injected.map((route) => route.pattern),
      STANDARD_ROUTES.map(([pattern]) => pattern)
    );
    for (const route of injected) {
      assert((await readFile(route.entrypoint)).length);
    }
    await writeFile(path.join(root, 'src/pages/index.astro'), '<p>custom home</p>');
    await assert.rejects(
      integration.hooks['astro:config:setup']({ config, injectRoute() {}, updateConfig() {} }),
      /Reserved standard route/
    );
    assert.equal(
      await readFile(path.join(root, 'src/pages/index.astro'), 'utf8'),
      '<p>custom home</p>'
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('build-time terminal headers preserve custom rules and remain idempotent', async () => {
  const { root } = await fixture();
  try {
    const dir = path.join(root, 'public');
    const original = await readFile(path.join(dir, '_headers'), 'utf8');
    await writeTerminalHeaders(dir);
    const first = await readFile(path.join(dir, '_headers'), 'utf8');
    assert(first.startsWith(original.trimEnd()));
    assert.match(first, /\/:locale\/terminal\/\*\n {2}X-Robots-Tag: noindex/);
    await writeTerminalHeaders(dir);
    assert.equal(await readFile(path.join(dir, '_headers'), 'utf8'), first);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('reserved routes also reject concrete locales, Markdown, index aliases and renamed parameters without overwriting them', async () => {
  const { root } = await fixture();
  const srcDir = pathToFileURL(path.join(root, 'src') + path.sep);
  try {
    await assertNoReservedRoutes(srcDir); // The user's projects page is allowed.
    for (const relative of [
      'index.md',
      'en/decoder/index.mdx',
      'en/dldata/index.md',
      'zh/dldata/AF-000001.astro',
      '[language]/about.md',
      'en/blog/custom.astro',
      'en/terminal/private.json.ts',
      'robots.txt.js',
    ]) {
      const file = path.join(root, 'src/pages', relative);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, 'User-owned content');
      await assert.rejects(
        assertNoReservedRoutes(srcDir, ['en', 'zh']),
        /Reserved standard route exists/
      );
      assert.equal(await readFile(file, 'utf8'), 'User-owned content');
      await rm(file);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('upgrader skips intermediate versions, preserves user files and runs doctor', async () => {
  const { root, files } = await fixture();
  const calls = [];
  try {
    async function run(args) {
      calls.push(args);
      if (args[0] === 'view') {
        return JSON.stringify(metadata);
      }
      if (args[0] === 'install') {
        const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
        pkg.dependencies['@anglefeint/astro-theme'] = metadata.version;
        await writeFile(
          path.join(root, 'node_modules/@anglefeint/astro-theme/package.json'),
          JSON.stringify(metadata)
        );
        await writeFile(path.join(root, 'package.json'), JSON.stringify(pkg));
      }
      return '';
    }
    const result = await upgradeProject({ root, run, log() {} });
    assert.equal(result.version, '0.29.0');
    assert.deepEqual(calls.at(-1), ['run', 'doctor']);
    assert(calls.some((args) => args[1] === '@anglefeint/astro-theme@0.29.0'));
    for (const [name, value] of Object.entries(files)) {
      if (name === 'package.json' || name === 'node_modules/@anglefeint/astro-theme/package.json') {
        continue;
      }
      assert.equal(await readFile(path.join(root, name), 'utf8'), value, name);
    }
    assert.equal(
      await readFile(path.join(result.backup, 'package.json'), 'utf8'),
      files['package.json']
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('failed doctor restores dependency files and reinstalls previous dependencies', async () => {
  const { root, files } = await fixture();
  const calls = [];
  try {
    await assert.rejects(
      upgradeProject({
        root,
        log() {},
        run: async (args) => {
          calls.push(args);
          if (args[0] === 'view') {
            return JSON.stringify(metadata);
          }
          if (args[0] === 'install') {
            await writeFile(path.join(root, 'package-lock.json'), 'new lock');
          }
          if (args[0] === 'run') {
            throw new Error('build failure');
          }
          return '';
        },
      }),
      /previous dependencies restored[\s\S]*Do not deploy dist/
    );
    assert.deepEqual(calls.at(-1), ['ci', '--ignore-scripts']);
    for (const [name, value] of Object.entries(files)) {
      assert.equal(await readFile(path.join(root, name), 'utf8'), value, name);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('dry run is read-only and unsupported target/schema/host requirements stop before writes', async () => {
  const { root, files } = await fixture();
  try {
    async function run() {
      return JSON.stringify(metadata);
    }
    await upgradeProject({ root, check: true, run, log() {} });
    await assert.rejects(readdir(path.join(root, '.anglefeint')), { code: 'ENOENT' });
    for (const targetMetadata of [
      { ...metadata, anglefeint: { projectSchema: 2 } },
      { ...metadata, peerDependencies: { astro: '^99.0.0' } },
      { ...metadata, engines: { node: '>=99' } },
      { ...metadata, version: '0.26.0' },
    ]) {
      await assert.rejects(
        upgradeProject({ root, run: async () => JSON.stringify(targetMetadata), log() {} })
      );
    }
    await assert.rejects(upgradeProject({ root, target: 'latest && echo bad', run }));
    await writeFile(path.join(root, 'pnpm-lock.yaml'), 'owned');
    await assert.rejects(upgradeProject({ root, run }), /Conflicting lockfiles/);
    await rm(path.join(root, 'pnpm-lock.yaml'));
    await rm(path.join(root, 'package-lock.json'));
    await assert.rejects(upgradeProject({ root, run }), /package-lock.json is required/);
    await writeFile(path.join(root, 'package-lock.json'), files['package-lock.json']);
    await writeFile(path.join(root, 'package.json'), '{"dependencies":{}}');
    await assert.rejects(upgradeProject({ root, run }), /fresh starter/);
    assert.equal(
      await readFile(path.join(root, 'src/site.config.ts'), 'utf8'),
      files['src/site.config.ts']
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('an incompatible Astro host sees the applicable prerequisite before any install', async () => {
  const { root } = await fixture();
  try {
    const lines = [];
    async function run(args) {
      assert.equal(args[0], 'view');
      return JSON.stringify({
        ...metadata,
        version: '0.37.0',
        peerDependencies: { astro: '^7.4.7' },
      });
    }
    await assert.rejects(
      upgradeProject({ root, run, log: (line) => lines.push(line) }),
      /requires Astro/
    );
    assert.match(lines.join('\n'), /npm install astro@\^7\.4\.12/);
    await assert.rejects(readdir(path.join(root, '.anglefeint')), { code: 'ENOENT' });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('upgrade guide uses only the open-closed version range and pins full commands to the target', async () => {
  const { root, files } = await fixture();
  try {
    const config = path.join(root, 'src/site.config.ts');
    const installed = path.join(root, 'node_modules/@anglefeint/astro-theme/package.json');
    const inline = 'export default { theme: {} };';
    await writeFile(config, inline);
    await writeFile(path.join(root, 'AGENTS.md'), 'Personal rules');
    const report = createUpgradeReporter(root, installed, files);
    const diagnostics = await report('0.48.1', '0.48.2');
    assert.deepEqual(versions(diagnostics), ['0.48.2']);
    assert.ok(diagnostics.includes('npx @anglefeint/astro-theme@0.48.2 doctor ai --json'));
    assert.ok(diagnostics.includes('npx @anglefeint/astro-theme@0.48.2 doctor ai --live'));
    assert.deepEqual(versions(await report('0.48.2', '0.48.3')), []);
    const skipped = await report('0.48.1', '0.48.3');
    assert.deepEqual(versions(skipped), ['0.48.2']);
    assert.ok(skipped.includes('npx @anglefeint/astro-theme@0.48.3 doctor ai --json'));
    assert.ok(skipped.includes('npx @anglefeint/astro-theme@0.48.3 doctor ai --live'));
    const sharedSearch = await report('0.47.0', '0.48.0');
    assert.deepEqual(versions(sharedSearch), ['0.48.0']);
    assert.match(sharedSearch, /search_site/);
    assert.ok(sharedSearch.includes('/<locale>/dldata/'));
    assert.ok(sharedSearch.includes('npx @anglefeint/astro-theme@0.48.0 data init --dry-run'));
    const preview = await report('0.42.0', '0.45.0');
    assert.deepEqual(versions(preview), ['0.43.0', '0.44.0', '0.44.2', '0.44.3', '0.45.0']);
    assert.doesNotMatch(preview, /\{version\}|@latest/);
    for (const command of ['config split', 'data init']) {
      const apply = 'npx @anglefeint/astro-theme@0.45.0 ' + command;
      assert.ok(preview.includes('\n' + apply + ' --dry-run\n'));
      assert.ok(preview.includes('\n' + apply + '\n'));
    }
    assert.ok(preview.includes('migrations.json'));
    assert.ok(preview.includes("owner's language"));
    assert.equal(await readFile(config, 'utf8'), inline);
    await assert.rejects(readdir(path.join(root, '.anglefeint')), { code: 'ENOENT' });

    // A modular project with all seed files gets exactly the same report.
    const dir = path.join(root, 'src/settings/dl-data');
    await mkdir(dir);
    const modular = "import { theme } from './settings/theme';";
    await writeFile(config, modular);
    for (const name of ['cyberpunk', 'cypherpunk', 'communist-espionage']) {
      await writeFile(path.join(dir, name + '.json'), '{}');
    }
    assert.equal(await report('0.42.0', '0.45.0'), preview);
    assert.equal(await report('0.42.0', '0.45.0', false), preview);

    for (const check of [true, false]) {
      const single = await report('0.44.4', '0.45.0', check);
      assert.deepEqual(versions(single), ['0.45.0']);
      assert.doesNotMatch(single, /ogImage|config split|data init/);
      assert.match(single, /WebMCP and ARD/);
      assert.ok(single.includes('webMcp: { enabled: true }'));
      assert.ok(single.includes('ard: { enabled: true }'));
      assert.ok(single.includes('/.well-known/ard.json'));
      assert.equal(await report('0.45.0', '0.45.0', check), '');
      assert.equal(await report('0.44.3', '0.44.4', check), '');
    }
    const earlier = await report('0.42.0', '0.43.0');
    assert.deepEqual(versions(earlier), ['0.43.0']);
    assert.doesNotMatch(earlier, /migrations\.json/);
    assert.match(earlier, /@0\.43\.0 config split --dry-run/);
    assert.doesNotMatch(await report('0.44.1', '0.44.2'), /1200×630/);
    assert.match(await report('0.44.2', '0.44.3'), /1200×630/);
    assert.deepEqual(versions(await report('0.27.0', '0.42.0')), [
      '0.28.0',
      '0.29.0',
      '0.31.0',
      '0.34.0',
      '0.36.2',
      '0.37.0',
      '0.40.0',
    ]);
    assert.equal(await readFile(config, 'utf8'), modular);
    assert.equal(await readFile(path.join(root, 'AGENTS.md'), 'utf8'), 'Personal rules');
    assert.equal(
      await readFile(path.join(root, 'package-lock.json'), 'utf8'),
      files['package-lock.json']
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

function createUpgradeReporter(root, installed, files) {
  return async function report(from, version, check = true) {
    await writeFile(installed, JSON.stringify({ version: from }));
    const lines = [];
    await upgradeProject({
      root,
      check,
      log: (line) => lines.push(line),
      run: async (args) => {
        if (args[0] === 'view') {
          return JSON.stringify({ ...metadata, version });
        }
        assert.equal(check, false);
        if (args[0] === 'install') {
          await writeFile(installed, JSON.stringify({ version }));
          const pkg = JSON.parse(files['package.json']);
          pkg.dependencies['@anglefeint/astro-theme'] = version;
          await writeFile(path.join(root, 'package.json'), JSON.stringify(pkg));
        }
        return '';
      },
    });
    return lines.filter((line) => line.startsWith('[')).join('\n');
  };
}

function versions(text) {
  return [...text.matchAll(/^\[([\d.]+)\]/gm)].map((match) => match[1]);
}
