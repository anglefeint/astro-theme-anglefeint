import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { promisify } from 'node:util';
import assert from 'node:assert/strict';
import test from 'node:test';

import { buildNewPageTemplate } from '../packages/theme/src/scaffold/new-page.mjs';

const run = promisify(execFile);

async function fixture(t, command) {
  const cwd = await mkdtemp(path.join(tmpdir(), 'angle-content-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const bin = path.resolve('packages/theme/src/cli-new-' + command + '.mjs');
  const env = { ...process.env, ANGLEFEINT_LOCALES: 'de' };
  return {
    cwd,
    invoke(...args) {
      return run(process.execPath, [bin, ...args], { cwd, env });
    },
  };
}

test('post CLI skips existing files and applies explicit locales without project config', async (t) => {
  const { cwd, invoke } = await fixture(t, 'post');
  await assert.rejects(invoke('one', '--locales'));
  await assert.rejects(invoke('one', '--locales', '../outside'));
  await invoke('one');
  const file = path.join(cwd, 'src/content/blog/de/one.md');
  await writeFile(file, 'custom');
  const { stdout } = await invoke('one', '--locales', 'de,ZH-HANT,zh-hant');
  assert.match(stdout, /Skipped existing files/);
  assert.equal(await readFile(file, 'utf8'), 'custom');
  assert.match(
    await readFile(path.join(cwd, 'src/content/blog/zh-hant/one.md'), 'utf8'),
    /^title: .+/m
  );
});

test('page CLI rejects reserved roots and keeps existing nested pages', async (t) => {
  const { cwd, invoke } = await fixture(t, 'page');
  await assert.rejects(invoke('blog/custom'), /reserved/);
  await assert.rejects(invoke('../outside'));
  await assert.rejects(invoke('work/demo', '--theme', 'unknown'));
  await invoke('work/demo', '--theme', 'AI');
  const file = path.join(cwd, 'src/pages/[lang]/work/demo.astro');
  const source = await readFile(file, 'utf8');
  assert.match(source, /AiPageLayout/);
  await assert.rejects(invoke('work/demo'), /already exists/);
  assert.equal(await readFile(file, 'utf8'), source);
});

test('page CLI refuses an occupied name even when its symlink target is absent', async (t) => {
  const { cwd, invoke } = await fixture(t, 'page');
  await invoke('work/demo');
  const target = path.join(cwd, 'absent');
  try {
    await symlink(target, path.join(cwd, 'src/pages/[lang]/work/link.astro'));
  } catch (error) {
    if (error.code === 'EPERM') {
      return t.skip('No symlink privilege');
    }
    throw error;
  }
  await assert.rejects(invoke('work/link'), /already exists/);
  await assert.rejects(readFile(target), { code: 'ENOENT' });
});

test('concurrent page creators have a single winner', async (t) => {
  const { cwd, invoke } = await fixture(t, 'page');
  const themes = ['ai', 'matrix', 'hacker'];
  const results = await Promise.allSettled(
    themes.map((theme) => invoke('parallel', '--theme', theme))
  );
  const winners = results.filter((result) => result.status === 'fulfilled');
  assert.equal(winners.length, 1);
  const content = await readFile(path.join(cwd, 'src/pages/[lang]/parallel.astro'), 'utf8');
  assert.equal(
    content,
    buildNewPageTemplate({ slug: 'parallel', theme: themes[results.indexOf(winners[0])] })
  );
  for (const result of results) {
    if (result.status === 'rejected') {
      assert.match(result.reason.stderr, /already exists/);
    }
  }
});
