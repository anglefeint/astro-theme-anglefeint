import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { performance } from 'node:perf_hooks';

const exec = promisify(execFile);

export function createTemplateCommands(context) {
  const { pm, project, npmCli, env, evidence, results, scripts } = context;
  return {
    command,
    run,
    server(mode, routes, inspect) {
      return checkServer(context, mode, routes, inspect);
    },
  };
  function run(name, args = [], options = {}) {
    return command(['run', name, ...(args.length && pm === 'npm' ? ['--'] : []), ...args], options);
  }
  async function command(
    args,
    { cwd = project, overrides = {}, reject = false, npm = false } = {}
  ) {
    const label = `${npm ? 'npm' : pm} ${args.join(' ')}`;
    console.log(label);
    const startedAt = new Date().toISOString();
    const commandStarted = performance.now();
    let output;
    try {
      output = await exec(process.execPath, [npmCli, ...(npm ? args : managerArgs(pm, args))], {
        cwd,
        env: { ...env, ...overrides },
        timeout: 600_000,
        maxBuffer: 40 * 1024 * 1024,
      });
    } catch (error) {
      output = error;
    }
    const seconds = Number(((performance.now() - commandStarted) / 1000).toFixed(3));
    const exitCode = output instanceof Error ? output.code : 0;

    const status = commandStatus(exitCode, reject);
    const log = `${output.stdout ?? ''}\n${output.stderr ?? ''}`;
    const logFile = `${results.length}.log`;
    await writeFile(path.join(evidence, logFile), log);
    results.push({
      command: label,
      exitCode,
      status,
      logFile,
      startedAt,
      seconds,
    });
    assert(status !== 'failed', `${label}\n${log}\nEvidence: ${evidence}`);
    if (args[0] === 'run' && !reject) {
      scripts.add(args[1]);
    }
    return log;
  }
}

function managerArgs(pm, args) {
  return pm === 'npm' ? args : ['exec', '--yes', '--package=pnpm@10', '--', 'pnpm', ...args];
}

async function stop(child) {
  if (child.exitCode !== null) {
    return;
  }
  if (process.platform === 'win32') {
    // Only the process tree started by this test, never a port's arbitrary owner.
    await exec('taskkill', ['/pid', String(child.pid), '/t', '/f']);
  } else {
    process.kill(-child.pid, 'SIGTERM');
  }
}

async function checkServer(
  { pm, project, npmCli, env, evidence, results, scripts },
  mode,
  routes,
  inspect
) {
  const startedAt = new Date().toISOString();
  const serverStarted = performance.now();
  const record = { command: `${pm} run ${mode}`, status: 'failed', routes, startedAt };
  const args = managerArgs(pm, [
    'run',
    mode,
    ...(pm === 'npm' ? ['--'] : []),
    '--host',
    '127.0.0.1',
    '--port',
    '0',
  ]);
  const child = spawn(process.execPath, [npmCli, ...args], {
    cwd: project,
    env: { ...env, ASTRO_DEV_BACKGROUND: '1', ASTRO_PREVIEW_BACKGROUND: '1' },
    detached: process.platform !== 'win32',
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (chunk) => (log += chunk));
  child.stderr.on('data', (chunk) => (log += chunk));

  let failure;
  try {
    const base = await waitForServer(child, () => log);
    for (const route of routes) {
      assert.equal((await fetch(base + route)).status, 200, mode + route);
    }
    if (inspect) {
      await inspect(base);
    }
    scripts.add(mode);
    record.status = 'passed';
  } catch (error) {
    failure = error;
  } finally {
    try {
      await stop(child);
    } catch (error) {
      record.status = 'failed';
      failure ??= error;
    } finally {
      record.seconds = Number(((performance.now() - serverStarted) / 1000).toFixed(3));
      results.push(record);
      await writeFile(path.join(evidence, `${mode}-${results.length}.log`), log);
    }
  }
  if (failure) {
    throw failure;
  }
}

async function waitForServer(child, readLog) {
  for (let i = 0; i < 120; i++) {
    const log = readLog();
    assert.equal(child.exitCode, null, log);
    // Use the port announced by this process, including OS-assigned ports.
    // Separate acceptance projects must never probe each other's servers.
    const base = log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    if (base && (await ready(base))) {
      return base;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  assert.fail(readLog());
}

function commandStatus(exitCode, reject) {
  if (!reject) {
    return exitCode === 0 ? 'passed' : 'failed';
  }
  return Number.isInteger(exitCode) && exitCode > 0 ? 'expected-rejection' : 'failed';
}

async function ready(base) {
  try {
    return (await fetch(`${base}/en/`, { signal: AbortSignal.timeout(1500) })).ok;
  } catch {
    return false;
  }
}
