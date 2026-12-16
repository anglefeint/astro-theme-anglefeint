import process from 'node:process';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  readdir,
  rm,
  symlink,
  access,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { splitConfig } from '../packages/theme/src/scaffold/config-split.mjs';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';

const source = `import { defineThemeConfig } from '@anglefeint/astro-theme/config';
import tracks from './tracks.json';
export { normalizeI18nConfig } from '@anglefeint/astro-theme/config';
// Keep the user's introduction and custom export.
export const THEME_CONFIG = defineThemeConfig({
  // Personal website identity.
  site: { title: 'Owner', url: process.env.ANGLEFEINT_SPLIT_TEST_URL || 'https://owner.example' },
  analytics: { googleAnalyticsId: '' },
  social: { links: [{label:'My link',href:'https://example.org'}] },
  theme: { comments: { enabled: false }, music: { enabled: true, tracks }, dlData: {enabled:false} },
  i18n: { defaultLocale: 'zh', locales: { zh: { site: {homeTitle:'我的站点'}, about: {sections:{who:'个人介绍'}} }, ja:{meta:{enabled:false}} } },
  aiReadableContent: { notes: 'Keep this extension.', links: [] },
});
`;
async function fixture(t, content = source) {
  const root = await mkdtemp(path.join(tmpdir(), 'anglefeint config migration '));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, 'src'));
  await writeFile(path.join(root, 'package.json'), '{"type":"module"}');
  await symlink(
    path.resolve('node_modules'),
    path.join(root, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir'
  );
  await writeFile(path.join(root, 'src/site.config.ts'), content);
  await writeFile(
    path.join(root, 'src/tracks.json'),
    '[{"title":"Personal song","src":"/music/personal.mp3"}]'
  );
  await writeFile(path.join(root, 'src/personal.txt'), 'Must survive migration.');
  return root;
}
function readEntry(root) {
  return readFile(path.join(root, 'src/site.config.ts'), 'utf8');
}
async function loadConfig(root) {
  return (await loadProjectModule(path.join(root, 'src/site.config.ts'))).THEME_CONFIG;
}

test('CLI exposes the command, previews without writes and rejects unknown flags', async (t) => {
  const root = await fixture(t);
  const cli = path.resolve('packages/theme/src/cli.mjs');
  const run = promisify(execFile);
  const options = { cwd: root };
  assert.match(
    (await run(process.execPath, [cli, 'config', 'split', '--help'], options)).stdout,
    /config split \[--dry-run\]/
  );
  assert.match(
    (await run(process.execPath, [cli, 'config', 'split', '--dry-run'], options)).stdout,
    /Dry run only/
  );
  await assert.rejects(
    run(process.execPath, [cli, 'config', 'split', '--force'], options),
    /Usage:/
  );
  assert.equal(await readEntry(root), source);
  await assert.rejects(access(path.join(root, '.anglefeint')), { code: 'ENOENT' });
});

test('dry run previews targets without executing configuration or creating any files', async (t) => {
  const root = await fixture(t);
  const before = await readdir(path.join(root, 'src'));
  const result = await splitConfig({
    root,
    dryRun: true,
    log() {},
    load() {
      throw new Error('Dry run must not execute config');
    },
  });
  assert.equal(result.dryRun, true);
  assert.ok(result.files.includes('src/settings/locales/zh.ts'));
  assert.equal(await readEntry(root), source);
  assert.deepEqual(await readdir(path.join(root, 'src')), before);
  await assert.rejects(access(path.join(root, '.anglefeint')), { code: 'ENOENT' });
});

test('migration preserves resolved values, rebases JSON imports and retains dynamic expressions, comments and exports', async (t) => {
  const root = await fixture(t);
  const before = await loadConfig(root);
  const result = await splitConfig({ root, log() {} });
  assert.equal(result.changed, true);
  assert.deepEqual(await loadConfig(root), before);
  assert.equal(await readFile(path.join(result.backup, 'site.config.ts'), 'utf8'), source);
  const site = await readFile(path.join(root, 'src/settings/site.ts'), 'utf8');
  assert.match(site, /process\.env\.ANGLEFEINT_SPLIT_TEST_URL/);
  assert.match(site, /Personal website identity/);
  assert.match(
    await readFile(path.join(root, 'src/settings/music.ts'), 'utf8'),
    /\.\.\/tracks\.json/
  );
  assert.match(await readEntry(root), /normalizeI18nConfig/);
  assert.equal(
    await readFile(path.join(root, 'src/personal.txt'), 'utf8'),
    'Must survive migration.'
  );
  const entry = await readEntry(root);
  assert.equal((await splitConfig({ root, log() {} })).already, true);
  assert.equal(await readEntry(root), entry);
});

test('pre-existing targets and symlinked folders are never overwritten', async (t) => {
  const root = await fixture(t);
  await mkdir(path.join(root, 'src/settings'));
  await writeFile(path.join(root, 'src/settings/site.ts'), 'My existing settings.');
  await assert.rejects(splitConfig({ root, log() {} }), /already exists/);
  assert.equal(await readEntry(root), source);
  assert.equal(
    await readFile(path.join(root, 'src/settings/site.ts'), 'utf8'),
    'My existing settings.'
  );
  await rm(path.join(root, 'src/settings'), { recursive: true });
  const outside = await mkdtemp(path.join(tmpdir(), 'anglefeint external settings '));
  t.after(() => rm(outside, { recursive: true, force: true }));
  await symlink(outside, path.join(root, 'src/settings'));
  await assert.rejects(splitConfig({ root, log() {} }), /symlinked/);
  assert.deepEqual(await readdir(outside), []);
});

test('failed post-migration validation restores entry and removes only newly created files', async (t) => {
  const root = await fixture(t);
  await mkdir(path.join(root, 'src/settings'));
  await writeFile(path.join(root, 'src/settings/keep.txt'), 'Existing personal data.');
  let calls = 0;
  await assert.rejects(
    splitConfig({
      root,
      log() {},
      async load(file) {
        const data = await loadProjectModule(file);
        return ++calls === 1
          ? data
          : { THEME_CONFIG: { ...data.THEME_CONFIG, site: { title: 'Changed' } } };
      },
    }),
    /Original configuration restored/
  );
  assert.equal(await readEntry(root), source);
  assert.deepEqual(await readdir(path.join(root, 'src/settings')), ['keep.txt']);
  assert.equal(
    await readFile(path.join(root, 'src/settings/keep.txt'), 'utf8'),
    'Existing personal data.'
  );
  assert.equal((await readdir(path.join(root, '.anglefeint/backups'))).length, 1);
});

test('custom executable declarations, computed properties and relocation-sensitive code are declined without writes', async (t) => {
  for (const config of [
    source.replace('site: {', '...other, site: {'),
    source.replace("title: 'Owner'", 'title: getTitle()'),
    source.replace("title: 'Owner'", 'title: import.meta.url'),
    source.replace("title: 'Owner'", 'title: (process.env.TITLE = "Changed")'),
    source.replace('export const THEME_CONFIG', 'const custom = 1;\nexport const THEME_CONFIG'),
  ]) {
    const root = await fixture(t, config);
    await assert.rejects(splitConfig({ root, dryRun: true, log() {} }));
    assert.equal(await readEntry(root), config);
    await assert.rejects(access(path.join(root, '.anglefeint')), { code: 'ENOENT' });
  }
});
