import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const suggest = path.resolve('scripts/suggest-doc-updates.mjs');
const validate = path.resolve('scripts/validate-doc-metadata.mjs');

test('Git discovery keeps literal path characters and expands new directories', async (t) => {
  const cwd = await fixture(t);
  await exec('git', ['init', '--quiet'], { cwd });
  const name = process.platform === 'win32' ? '中文 article.md' : '中文 -> guide\n1.md';
  await mkdir(path.join(cwd, 'docs'));
  await writeFile(path.join(cwd, 'docs', name), '# Test');
  const report = await suggestions(cwd);
  assert.deepEqual(report.changedFiles, ['docs/' + name]);
});

test('both document tools exclude DL Data and read allowed sidecars', async (t) => {
  const cwd = await fixture(t);
  await mkdir(path.join(cwd, 'src/content/dl-data'), { recursive: true });
  await writeFile(path.join(cwd, 'src/content/dl-data/item.md'), '# Content');
  await writeFile(
    path.join(cwd, 'README.md'),
    '#starter\nnpx @anglefeint/astro-theme@latest upgrade'
  );
  await writeFile(
    path.join(cwd, 'README.meta.yaml'),
    'doc_id: readme\ndoc_role: user-guide\ndoc_scope: [setup]\nupdate_triggers: [config-change]\n'
  );
  const { stdout } = await exec(process.execPath, [validate], { cwd });
  assert.match(stdout, /Scanned 1 markdown/);
  const report = await suggestions(cwd, 'README.md');
  assert.deepEqual(report.metadataErrors, []);
  assert.equal(report.directHits[0].file, 'README.md');
});

test('malformed routing fields are reported without crashing suggestion discovery', async (t) => {
  const cwd = await fixture(t);
  await writeFile(path.join(cwd, 'bad.md'), '---\ndoc_scope: setup\nsync_targets: 4\n---\n');
  const result = await suggestions(cwd, 'package.json');
  assert.equal(result.metadataErrors[0].file, 'bad.md');
  assert.match(result.metadataErrors[0].error, /doc_scope/);
});

async function suggestions(cwd, ...files) {
  const { stdout } = await exec(process.execPath, [suggest, '--json', ...files], { cwd });
  return JSON.parse(stdout);
}

async function fixture(t) {
  const cwd = await mkdtemp(path.join(tmpdir(), 'anglefeint-doc-tools-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  return cwd;
}
