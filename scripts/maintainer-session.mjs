import { spawn } from 'node:child_process';
import { closeSync, openSync, writeSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { performance } from 'node:perf_hooks';
import { captureMaintainerEvidence } from './maintainer-evidence.mjs';
import { summarizeMaintainerTiming } from './maintainer-timing.mjs';

// Maintainer-only reporting; never distributed to starter or the theme package.
export async function createMaintainerSession(name, { root = process.cwd() } = {}) {
  const evidence = path.join(root, 'acceptance-results');
  await mkdir(evidence, { recursive: true });
  const lock = path.join(evidence, '.maintainer-lock');

  const waitingSince = Date.now();
  await acquireLock(lock, waitingSince);
  let directory;
  try {
    directory = await mkdtemp(path.join(evidence, `maintainer-${Date.now()}-${process.pid}-`));
    await writeFile(path.join(lock, 'owner.json'), JSON.stringify({ pid: process.pid, name }));
  } catch (error) {
    await rm(lock, { recursive: true, force: true });
    throw error;
  }
  const started = Date.now();
  const stages = [];
  console.log(`[maintainer] ${name}; logs: ${directory}`);

  return { stage, run, close };
  async function stage(
    label,
    operation,
    { cwd = root, env = process.env, artifacts = false } = {}
  ) {
    return recordStage(stages, label, operation, { cwd, env, artifacts });
  }
  async function run(command, args, { cwd = root, env = process.env, interactive = false } = {}) {
    return stage(
      [command, ...args].join(' '),

      (record) =>
        runLoggedCommand(
          record,
          { command, args, cwd, env, interactive },
          path.join(directory, `${stages.length}.log`)
        ),
      {
        cwd,
        env,
        artifacts:
          command === 'npm' &&
          args[0] === 'run' &&
          ['check', 'doctor', 'build', 'e2e'].includes(args[1]),
      }
    );
  }

  async function close() {
    const ended = Date.now();
    try {
      await writeFile(
        path.join(directory, 'summary.json'),
        JSON.stringify(
          {
            name,
            startedAt: new Date(started).toISOString(),
            endedAt: new Date(ended).toISOString(),
            lockWaitSeconds: Number(((started - waitingSince) / 1000).toFixed(3)),
            seconds: Number(((ended - started) / 1000).toFixed(2)),
            timing: summarizeMaintainerTiming(started, ended, stages),
            stages,
          },
          null,
          2
        )
      );
      console.log(`[maintainer] Finished; summary: ${path.join(directory, 'summary.json')}`);
    } finally {
      await rm(lock, { recursive: true, force: true });
    }
  }
}

async function acquireLock(lock, waitingSince) {
  let lastNotice = 0;
  for (;;) {
    try {
      await mkdir(lock);
      break;
    } catch (error) {
      if (error.code !== 'EEXIST') {
        throw error;
      }

      await checkOwner(lock, waitingSince);
      if (Date.now() - lastNotice >= 30_000) {
        console.log(`[maintainer] Waiting for another maintainer operation; lock: ${lock}`);
        lastNotice = Date.now();
      }
      await delay(250);
    }
  }
}

async function checkOwner(lock, waitingSince) {
  let owner;
  try {
    owner = JSON.parse(await readFile(path.join(lock, 'owner.json'), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
  if (!owner && Date.now() - waitingSince > 5000) {
    throw new Error(`Incomplete maintainer lock: inspect ${lock} before retrying.`);
  }
  if (owner) {
    try {
      process.kill(owner.pid, 0);
    } catch (error) {
      if (error.code === 'ESRCH') {
        throw new Error(
          `Interrupted maintainer session: inspect ${lock} before removing its stale lock.`
        );
      }
      throw error;
    }
  }
}

async function recordStage(stages, label, operation, { cwd, env, artifacts }) {
  const record = { label, status: 'running', startedAt: new Date().toISOString() };
  stages.push(record);
  const start = Date.now();
  let evidenceMs = 0;
  console.log(`[stage ${stages.length}] START ${label}`);
  const heartbeat = setInterval(() => {
    console.log(`[stage] RUNNING ${label} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
  }, 30_000);
  try {
    const beforeStarted = performance.now();
    record.evidence = { before: await captureMaintainerEvidence(cwd, { env }) };
    evidenceMs += performance.now() - beforeStarted;
    const operationStarted = performance.now();
    let value;
    try {
      value = await operation(record);
    } finally {
      record.operationSeconds = Number(((performance.now() - operationStarted) / 1000).toFixed(3));
    }
    record.status = 'passed';
    return value;
  } catch (error) {
    record.status = 'failed';
    throw error;
  } finally {
    record.evidence ??= {};
    const afterStarted = performance.now();
    record.evidence.after = await captureMaintainerEvidence(cwd, { env, artifacts });
    evidenceMs += performance.now() - afterStarted;
    record.evidenceSeconds = Number((evidenceMs / 1000).toFixed(3));
    clearInterval(heartbeat);
    record.seconds = Number(((Date.now() - start) / 1000).toFixed(2));
    record.endedAt = new Date().toISOString();
    console.log(
      `[stage] ${record.status.toUpperCase()} ${label} (${record.seconds}s)${record.log ? `; log: ${record.log}` : ''}`
    );
  }
}

async function runLoggedCommand(record, { command, args, cwd, env, interactive }, log) {
  record.cwd = cwd;
  record.command = { executable: command, args };

  record.log = log;
  const fd = openSync(record.log, 'w');
  const [executable, argv] =
    command === 'npm' && process.platform === 'win32'
      ? ['cmd.exe', ['/d', '/s', '/c', 'npm', ...args]]
      : [command, args];
  try {
    const commandStarted = performance.now();
    try {
      await executeChild(record, { executable, argv, cwd, env, interactive }, fd);
    } finally {
      record.commandSeconds = Number(((performance.now() - commandStarted) / 1000).toFixed(3));
    }
  } catch (error) {
    if (!interactive) {
      const tail = (await readFile(record.log, 'utf8')).split(/\r?\n/).slice(-20);
      console.error(tail.map((line) => line.slice(0, 400)).join('\n'));
    }
    throw error;
  } finally {
    closeSync(fd);
  }
}

function executeChild(record, { executable, argv, cwd, env, interactive }, fd) {
  return new Promise((resolve, reject) => {
    // Preserve npm's terminal/authentication behavior; never record interactive input.
    const child = spawn(executable, argv, {
      cwd,
      env,
      stdio: interactive ? 'inherit' : ['inherit', 'pipe', 'pipe'],
    });
    if (interactive) {
      writeSync(
        fd,
        'Interactive output remains on the terminal; only exit status is recorded here.\n'
      );
    }
    child.stdout?.on('data', (chunk) => {
      writeSync(fd, chunk);
    });
    child.stderr?.on('data', (chunk) => {
      writeSync(fd, chunk);
    });
    child.on('error', reject);
    child.on('close', (code, signal) => {
      record.exitCode = code;
      record.signal = signal;
      if (code === 0) {
        resolve();
      } else {
        reject(
          Object.assign(
            new Error(
              `${record.command.executable} failed (${signal || code}); log: ${record.log}`
            ),
            { exitCode: code ?? 1 }
          )
        );
      }
    });
  });
}
