import { dataSeeds } from '../packages/theme/src/scaffold/data-seeds.mjs';
import { starterSourcePath } from '../scripts/starter-manifest.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, mkdir, readFile, readdir, writeFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { initData } from '../packages/theme/src/scaffold/data-init.mjs';
import { loadProjectModule } from '../packages/theme/src/scaffold/project-config.mjs';

const cli = path.resolve('packages/theme/src/cli.mjs');
function run(cwd, ...args) {
  return promisify(execFile)(process.execPath, [cli, 'data', 'init', ...args], { cwd });
}
function config(body) {
  return `import { defineThemeConfig } from '@anglefeint/astro-theme/config';
export const THEME_CONFIG=defineThemeConfig({site:{title:'Personal'},${body}});
`;
}
async function fixture(t, body = '') {
  const root = await mkdtemp(path.join(tmpdir(), 'data init '));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, 'src/settings'), { recursive: true });
  await writeFile(path.join(root, 'package.json'), '{"type":"module"}');
  await symlink(
    path.resolve('node_modules'),
    path.join(root, 'node_modules'),
    process.platform === 'win32' ? 'junction' : 'dir'
  );
  const entry = path.join(root, 'src/site.config.ts');
  await writeFile(entry, config(body));
  return {
    root,
    entry,
    read: async () => (await loadProjectModule(entry)).THEME_CONFIG.theme.dlData,
  };
}

test('CLI previews and seeds a single-file site once, with identical starter data', async (t) => {
  const { root, entry, read } = await fixture(t);
  assert.match((await run(root, '--help')).stdout, /data init/);
  await assert.rejects(run(root, '--force'), /Usage/);
  assert.ok((await run(root, '--dry-run')).stdout.includes(dataSeeds[0] + '.json'));
  assert.deepEqual(await readdir(path.join(root, 'src/settings')), []);
  assert.equal(await readFile(entry, 'utf8'), config(''));
  await assert.rejects(readdir(path.join(root, '.anglefeint')), { code: 'ENOENT' });
  await run(root);
  const data = await read();
  const starter = path.join(root, 'src/settings/dl-data.ts');
  await writeFile(starter, await readFile(starterSourcePath('src/settings/dl-data.ts')));
  const { dlData } = await loadProjectModule(starter);
  assert.deepEqual(data.topics, dlData.topics);
  assert.equal(data.topics.length, dataSeeds.length);
  assert.equal(data.defaultTopic, data.topics[0].id);
  const folder = path.join(root, 'src/settings/dl-data');
  for (const name of await readdir(folder)) {
    assert.deepEqual(
      await readFile(path.join(folder, name)),
      await readFile(starterSourcePath('src/settings/dl-data/' + name))
    );
  }
  const file = path.join(folder, dataSeeds[0] + '.json');
  await writeFile(file, '{"personal":true}');
  assert.match((await run(root)).stdout, /Nothing changed/);
  assert.equal(await readFile(file, 'utf8'), '{"personal":true}');
});
test('modular site keeps existing topics, user edits and disabled status', async (t) => {
  const { root, entry, read } = await fixture(t);
  await writeFile(entry, "import { theme } from './settings/theme';\n" + config('theme'));
  const folder = path.join(root, 'src/settings');
  await writeFile(
    path.join(folder, 'theme.ts'),
    "import { dlData } from './dl-data'; export const theme={dlData};"
  );
  await mkdir(path.join(folder, 'dl-data'));
  const personal = JSON.stringify({
    id: 'personal',
    title: 'My research',
    records: [{ id: 'AF-900001', title: 'Mine', url: 'https://example.org' }],
  });
  const filename = dataSeeds[0] + '.json';
  const owned = path.join(folder, 'dl-data', filename);
  await writeFile(owned, personal);
  const source = `import mine from './dl-data/${filename}'; export const dlData={enabled:false,topics:[mine,]} satisfies object;`;
  await writeFile(path.join(folder, 'dl-data.ts'), source);
  const result = await initData({ root, log() {} });
  assert.equal(await readFile(path.join(result.backup, 'dl-data.ts'), 'utf8'), source);
  const data = await read();
  assert.equal(data.enabled, false);
  assert.equal(data.defaultTopic, 'personal');
  assert.equal(data.topics.length, dataSeeds.length);
  assert.equal(await readFile(owned, 'utf8'), personal);
});
test('conflicting identities stop before writing', async (t) => {
  const seed = starterSourcePath('src/settings/dl-data/' + dataSeeds[0] + '.json');
  const { id } = JSON.parse(await readFile(seed, 'utf8'));
  const other = await fixture(
    t,
    `theme:{dlData:{topics:[{id:${JSON.stringify(id)},title:'Mine',records:[]}]}}`
  );
  await assert.rejects(run(other.root), /duplicate/);
  assert.deepEqual(await readdir(path.join(other.root, 'src/settings')), []);
});
test('verification failure rolls back both registration and new files', async (t) => {
  const { root, entry } = await fixture(t, 'theme:{comments:{enabled:false}}');
  const previous = await readFile(entry, 'utf8');
  const original = await loadProjectModule(entry);
  await assert.rejects(
    initData({ root, log() {}, load: async () => original }),
    /Original configuration restored/
  );
  assert.equal(await readFile(entry, 'utf8'), previous);
  assert.deepEqual(await readdir(path.join(root, 'src/settings')), []);
});
