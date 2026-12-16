import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import process from 'node:process';

const exec = promisify(execFile);
const script = path.resolve('scripts/check-adapter-contract.mjs');

test('current configuration uses the registered integration and rejects a missing registration', async (t) => {
  const { stdout } = await check(process.cwd());
  assert.match(stdout, /passed/);
  const root = await fixture(t);
  await writeFile(
    path.join(root, 'tsconfig.json'),
    JSON.stringify({ extends: '@anglefeint/astro-theme/tsconfig' })
  );
  await writeFile(path.join(root, 'astro.config.mjs'), 'export default {integrations:[]}');
  await assert.rejects(check(root), /anglefeint-project/);
});

test('copied adapters still require three Vite aliases and five TypeScript paths', async (t) => {
  const root = await fixture(t);
  const names = [
    '@anglefeint/site-config',
    '@anglefeint/site-i18n',
    '@anglefeint/theme-default-i18n',
  ];
  const astro = path.join(root, 'astro.config.mjs');
  const ts = path.join(root, 'tsconfig.json');
  await writeFile(astro, 'export default {}');
  await writeFile(ts, '{}');
  await assert.rejects(check(root), (error) => {
    assert.equal(error.stderr.match(/missing vite alias/g)?.length, 3);
    assert.equal(error.stderr.match(/missing compilerOptions.paths/g)?.length, 5);
    return true;
  });
  await writeFile(
    astro,
    'export default ' +
      JSON.stringify({
        vite: { resolve: { alias: Object.fromEntries(names.map((name) => [name, 'src'])) } },
      })
  );
  const keys = [...names, names[0] + '/*', names[1] + '/*'];
  await writeFile(
    ts,
    JSON.stringify({
      compilerOptions: { paths: Object.fromEntries(keys.map((key) => [key, ['src']])) },
    })
  );
  assert.match((await check(root)).stdout, /passed/);
});

function check(cwd) {
  return exec(process.execPath, [script], { cwd });
}

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'anglefeint-adapter-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const name of ['node_modules', 'src']) {
    await symlink(
      path.resolve(name),
      path.join(root, name),
      process.platform === 'win32' ? 'junction' : 'dir'
    );
  }
  return root;
}
