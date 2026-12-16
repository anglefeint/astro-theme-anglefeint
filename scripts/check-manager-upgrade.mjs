// Isolated, opt-in real package manager contract. No browser or publication.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile, rm, access, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { promisify } from 'node:util';
import { STARTER_SCRIPTS } from './starter-package.mjs';

const pm = process.argv[2];
const lock = {
  npm: 'package-lock.json',
  pnpm: 'pnpm-lock.yaml',
  yarn1: 'yarn.lock',
  yarn4: 'yarn.lock',
  bun: 'bun.lock',
}[pm];
assert.equal(
  typeof lock,
  'string',
  'Use npm run check:manager-upgrade -- npm|pnpm|yarn1|yarn4|bun'
);
const binary = pm.startsWith('yarn') ? 'yarn' : pm;
const repo = process.cwd();
const theme = path.join(repo, 'packages/theme');
const pkg = JSON.parse(await readFile(path.join(theme, 'package.json'), 'utf8'));
const { name, version } = pkg;
const dir = await mkdtemp(path.join(tmpdir(), 'anglefeint-manager-'));
const root = path.join(dir, 'personal blog');
const env = {
  ...process.env,
  npm_config_audit: 'false',
  npm_config_fund: 'false',
  npm_config_fetch_retries: '0',
  COREPACK_ENABLE_AUTO_PIN: '0',
};
// A candidate may be repacked with the same version. Keep it out of shared caches.
env.npm_config_cache = path.join(dir, 'npm-cache');
env.XDG_CACHE_HOME = path.join(dir, 'cache');
if (pm === 'pnpm') {
  env.npm_config_store_dir = path.join(dir, 'pnpm-store');
}
if (pm === 'yarn1') {
  env.YARN_CACHE_FOLDER = path.join(dir, 'classic-cache');
}
if (pm === 'yarn4') {
  env.YARN_GLOBAL_FOLDER = path.join(dir, 'modern-cache');
}
if (pm === 'bun') {
  env.BUN_INSTALL_CACHE_DIR = path.join(dir, 'bun-cache');
}
delete env.npm_execpath;
delete env.npm_config_workspace;
delete env.npm_config_workspaces;
const exec = promisify(execFile);
async function run(cmd, args, cwd = root) {
  return (await exec(cmd, args, { cwd, env, maxBuffer: 30 * 1024 * 1024, timeout: 600000 })).stdout;
}
function file(f) {
  return path.join(root, f);
}
function read(f) {
  return readFile(file(f), 'utf8');
}
function write(f, data) {
  return writeFile(file(f), data);
}
async function installed() {
  return JSON.parse(await read('node_modules/' + name + '/package.json')).version;
}
const cli = path.join(theme, 'src/cli.mjs');
function upgrade(...args) {
  return run(process.execPath, [cli, 'upgrade', ...args]);
}
const files = [
  'package.json',
  lock,
  'src/site.config.ts',
  'src/settings/site.ts',
  'src/settings/dl-data.ts',
  'AGENTS.md',
  'public/personal.txt',
  'src/content/blog/en/starter-guide-1-configure-your-site.md',
];
function sample() {
  return Promise.all(files.map(read));
}
const previous = pm === 'yarn4' ? '0.44.4' : '0.46.2';
const missing = '99.0.0-test.1';
let server;
let ok = false;
try {
  await mkdir(root);
  const archive = path.join(dir, 'starter.tar');
  await run('git', ['archive', '--format=tar', '--output=' + archive, 'starter'], repo);
  await run('tar', ['-xf', archive, '-C', root]);
  const manifest = JSON.parse(await read('package.json'));
  manifest.dependencies[name] = previous;
  manifest.scripts.upgrade = 'npx @anglefeint/astro-theme@latest upgrade';
  await write('package.json', JSON.stringify(manifest, null, 2) + '\n');
  await write('public/personal.txt', 'preserve');
  if (pm !== 'npm') {
    await rm(file('package-lock.json'), { force: true });
  }
  if (pm === 'yarn4') {
    await write(
      '.yarnrc.yml',
      'nodeLinker: node-modules\nnpmRegistryServer: "https://registry.npmjs.org"\n'
    );
  }
  if (pm === 'yarn1') {
    await write('.npmrc', 'registry=https://registry.npmjs.org/\n');
  }
  const managerVersion = (await run(binary, ['--version'])).trim();
  if (binary === 'yarn') {
    assert.equal(managerVersion[0], pm.at(-1));
  }
  console.log(pm, managerVersion, previous, '->', version, dir);
  await run(binary, [
    'install',
    ...(pm === 'yarn4' ? ['--mode=skip-build'] : ['--ignore-scripts']),
  ]);
  assert.equal(await installed(), previous);
  const [pack] = JSON.parse(
    await run('npm', ['pack', theme, '--json', '--ignore-scripts', '--pack-destination', dir], dir)
  );
  const bytes = await readFile(path.join(dir, pack.filename));
  const old = (await run('npm', ['view', name + '@' + previous, 'dist.tarball'], dir)).trim();
  const registryData = { name, versions: {}, 'dist-tags': { latest: version }, time: {} };
  server = createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    if (url === '/candidate.tgz') {
      res.setHeader('content-length', bytes.length);
      res.end(bytes);
      return;
    }
    if (url.endsWith('/astro-theme-' + previous + '.tgz')) {
      res.writeHead(302, { location: old });
      res.end();
      return;
    }
    if (url === '/' + name || url.startsWith('/' + name + '/')) {
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(registryData.versions[url.split('/')[3]] ?? registryData));
      return;
    }
    // Bun's temporary runner uses the registry for all dependencies.
    if (pm === 'bun' && url !== '/missing.tgz' && req.method === 'GET') {
      res.writeHead(302, { location: 'https://registry.npmjs.org' + req.url });
      res.end();
      return;
    }
    res.writeHead(404);
    res.end('Missing fixture');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const registry = 'http://127.0.0.1:' + server.address().port;
  for (const v of [version, missing]) {
    const dist = {
      tarball: registry + (v === version ? '/candidate.tgz' : '/missing.tgz'),
      integrity:
        v === version
          ? pack.integrity
          : 'sha512-' + createHash('sha512').update('missing').digest('base64'),
    };
    registryData.versions[v] = { ...pkg, version: v, dist };
    registryData.time[v] = new Date().toISOString();
  }
  if (pm === 'yarn4') {
    await write(
      '.yarnrc.yml',
      (await read('.yarnrc.yml')) +
        'unsafeHttpWhitelist: ["127.0.0.1"]\nnpmScopes:\n  anglefeint:\n    npmRegistryServer: "' +
        registry +
        '"\n'
    );
  } else if (pm === 'bun') {
    await write('bunfig.toml', '[install.scopes]\n"@anglefeint" = "' + registry + '"\n');
  } else {
    await write(
      '.npmrc',
      '@anglefeint:registry=' +
        registry +
        '/\nregistry=https://registry.npmjs.org/\nfetch-retries=0\n'
    );
  }
  const initial = await sample();
  const preview = await upgrade('--check');
  assert.ok(preview.includes(previous + ' -> ' + version));
  if (pm === 'npm') {
    const legacy = await run('npm', ['run', 'upgrade', '--', '--check']);
    assert.ok(legacy.includes('Upgrader ' + version));
  }
  assert.deepEqual(await sample(), initial);
  for (const failure of ['install', 'doctor', 'kill']) {
    if (failure === 'doctor') {
      await write(
        'package.json',
        JSON.stringify(
          { ...manifest, scripts: { ...manifest.scripts, doctor: 'node -e "process.exit(17)"' } },
          null,
          2
        )
      );
    }
    const before = await sample();
    if (failure === 'kill') {
      // Kill only this child, after the real installer exits and before doctor.
      const child = `
       import {upgradeProject} from '${new URL('../packages/theme/src/upgrade/index.mjs', import.meta.url).href}';
       import {execute} from '${new URL('../packages/theme/src/package-manager/execute.mjs', import.meta.url).href}';
       await upgradeProject({run(args,cwd,extra){
         if(args[0]==='run'&&args[1]==='doctor')process.kill(process.pid,'SIGKILL');
         return execute('${binary}',args,cwd,extra);
       }});`;
      await assert.rejects(run(process.execPath, ['--input-type=module', '-e', child]), {
        signal: 'SIGKILL',
      });
      assert.equal(await installed(), version);
      await assert.rejects(upgrade('--check'), /interrupted/);
      await assert.rejects(run(process.execPath, [cli, 'doctor']), /interrupted/);
      const stale = (await upgrade('--recover')).trim().split(' ').at(-1);
      await write(lock, '');
      await assert.rejects(upgrade('--recover', stale), /changed/);
      assert.equal(await read(lock), '');
      const token = (await upgrade('--recover')).trim().split(' ').at(-1);
      assert.match(token, /^[a-f0-9]{16}$/);
      await upgrade('--recover', token);
    } else {
      await assert.rejects(upgrade('--to', failure === 'install' ? missing : version), (error) => {
        assert.match(error.message, /previous dependencies restored/);
        if (failure === 'doctor') {
          assert.match(error.message, /run doctor/);
        }
        return true;
      });
    }
    assert.equal(await installed(), previous);
    assert.deepEqual(await sample(), before);
    await write('package.json', initial[0]);
    console.log(failure, 'recovery passed');
  }
  if (pm === 'npm') {
    await run('npm', ['run', 'upgrade', '--', '--to', version]);
  } else {
    await upgrade('--to', version);
  }
  assert.equal(await installed(), version);
  for (const source of [
    'src/cli.mjs',
    'src/upgrade/index.mjs',
    'src/upgrade/snapshot.mjs',
    'src/package-manager/index.mjs',
  ]) {
    assert.equal(
      await read('node_modules/' + name + '/' + source),
      await readFile(path.join(theme, source), 'utf8'),
      source
    );
  }
  assert.deepEqual((await sample()).slice(2), initial.slice(2));
  await access(file('dist/en/index.html'));
  await write(
    'package.json',
    JSON.stringify({ ...JSON.parse(await read('package.json')), scripts: STARTER_SCRIPTS }, null, 2)
  );
  if (pm === 'bun') {
    env.BUN_CONFIG_REGISTRY = registry;
  }
  const result = await run(binary, ['run', 'upgrade', ...(pm === 'npm' ? ['--'] : []), '--check']);
  assert.ok(result.includes('Upgrader ' + version), result);
  console.log(pm, 'passed upgrade, doctor, build, preservation and latest launcher');
  ok = true;
} finally {
  server?.close();
  if (ok) {
    await rm(dir, { force: true, recursive: true });
  } else {
    console.error('Retained isolated fixture:', dir);
  }
}
