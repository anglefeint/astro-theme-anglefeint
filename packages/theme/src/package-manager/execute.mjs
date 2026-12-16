import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import process from 'node:process';

const exec = promisify(execFile);

export async function execute(binary, args, cwd, extraEnv = {}) {
  let command = binary;
  let argv = args;
  if (binary === 'npm' && /(?:^|[\\/])npm-cli\.js$/.test(process.env.npm_execpath ?? '')) {
    command = process.execPath;
    argv = [process.env.npm_execpath, ...args];
  } else if (process.platform === 'win32' && binary !== 'bun') {
    // Windows package manager shims are .cmd files. Never pass shell syntax to cmd.
    if (![binary, ...args].every((arg) => /^[\w@./:+-]+$/.test(arg))) {
      throw new Error('Unsafe argument for Windows command shim.');
    }
    command = 'cmd.exe';
    argv = ['/d', '/s', '/c', binary, ...args];
  }
  try {
    const { stdout } = await exec(command, argv, {
      cwd,
      env: { ...process.env, COREPACK_ENABLE_AUTO_PIN: '0', ...extraEnv },
      maxBuffer: 20 * 1024 * 1024,
    });
    return stdout;
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(
        'Cannot find ' + binary + ' on PATH. Install the project’s package manager first.',
        { cause: error }
      );
    }
    // Several CLIs (notably Yarn 4) report errors only on stdout.
    if (!error.stderr && error.stdout) {
      throw new Error(error.message + '\n' + error.stdout.slice(-1800), { cause: error });
    }
    throw error;
  }
}
