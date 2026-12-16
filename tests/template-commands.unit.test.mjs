import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createTemplateCommands } from '../scripts/template-commands.mjs';

for (const pm of ['npm', 'pnpm']) {
  test(pm + ' template commands preserve arguments, evidence and expected failures', async (t) => {
    const project = await mkdtemp(path.join(tmpdir(), 'angle-commands-'));
    t.after(() => rm(project, { recursive: true, force: true }));
    const npmCli = path.join(project, 'fixture.mjs');
    await writeFile(
      npmCli,
      'console.log(JSON.stringify(process.argv.slice(2)));process.exitCode=Number(process.env.RESULT);'
    );
    const results = [],
      scripts = new Set();
    const { command, run } = createTemplateCommands({
      pm,
      project,
      npmCli,
      env: { RESULT: '0' },
      evidence: project,
      results,
      scripts,
    });
    const output = await run('build', ['--flag']);
    assert.deepEqual(
      JSON.parse(output),
      pm === 'npm'
        ? ['run', 'build', '--', '--flag']
        : ['exec', '--yes', '--package=pnpm@10', '--', 'pnpm', 'run', 'build', '--flag']
    );
    assert.equal(await readFile(path.join(project, '0.log'), 'utf8'), output);
    const rejected = await command(['run', 'invalid'], {
      npm: true,
      reject: true,
      overrides: { RESULT: '7' },
    });
    assert.deepEqual(JSON.parse(rejected), ['run', 'invalid']);
    await assert.rejects(run('bad', [], { overrides: { RESULT: '2' } }), /Evidence/);
    await assert.rejects(run('unexpected', [], { reject: true }), /Evidence/);
    assert.deepEqual([...scripts], ['build']);
    assert.deepEqual(
      results.map((r) => [r.status, r.exitCode]),
      [
        ['passed', 0],
        ['expected-rejection', 7],
        ['failed', 2],
        ['failed', 0],
      ]
    );
  });
}

test('template server keeps failed inspection evidence and stops its child', async (t) => {
  const project = await mkdtemp(path.join(tmpdir(), 'angle-server-'));
  t.after(() => rm(project, { recursive: true, force: true }));
  const npmCli = path.join(project, 'server.mjs');
  await writeFile(
    npmCli,
    `import {createServer} from 'node:http';
const server=createServer((req,res)=>res.end('ok'));
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port));
setTimeout(()=>process.exit(1),15000).unref();`
  );
  const results = [],
    scripts = new Set();
  const { server } = createTemplateCommands({
    pm: 'npm',
    project,
    npmCli,
    env: {},
    evidence: project,
    results,
    scripts,
  });
  const fault = new Error('inspection failed');
  await assert.rejects(
    server('preview', ['/en/'], () => {
      throw fault;
    }),
    (error) => error === fault
  );
  assert.equal(results[0].status, 'failed');
  assert.equal(scripts.size, 0);
  assert.match(await readFile(path.join(project, 'preview-1.log'), 'utf8'), /127\.0\.0\.1/);
});
