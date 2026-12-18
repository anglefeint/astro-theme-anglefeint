import { execFileSync } from 'node:child_process';

export const sha = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i;
const versionPattern = /^\d+\.\d+\.\d+$/;
export const usage = `Usage: npm run release:closeout -- prepare --version <version> --source <sha> --starter <sha> [--session acceptance-results/<session>/summary.json ...]
       npm run release:closeout -- verify --receipt acceptance-results/<closeout>/receipt.json
Prepare collects fresh identities and writes announcement notes plus an observational receipt.
Verify reads back the source tag, remote branches and GitHub Release body.
Stable releases only. Neither mode publishes, commits, pushes, installs, downloads npm tarballs or runs validation suites.
Run the selected technical checks and canonical npm download verifier first; receipts never skip gates.`;

export function parseCloseoutArgs(argv) {
  if (argv.length === 1 && ['--help', '-h'].includes(argv[0])) {
    return { help: true };
  }
  const [mode, ...args] = argv;
  if (!['prepare', 'verify'].includes(mode)) {
    throw new Error('Choose prepare or verify.');
  }
  const result = { mode, sessions: [] };
  const allowed = new Set(
    mode === 'prepare' ? ['version', 'source', 'starter', 'session'] : ['receipt']
  );
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].slice(2);
    if (!args[i].startsWith('--') || !allowed.has(key) || (key !== 'session' && key in result)) {
      throw new Error('Unknown or duplicate closeout argument.');
    }
    const value = args[i + 1];
    if (!value || value.startsWith('--')) {
      throw new Error(`Missing --${key} value.`);
    }
    if (key === 'session') {
      result.sessions.push(value);
    } else {
      result[key] = value;
    }
  }
  if (mode === 'prepare') {
    validateIdentity(result);
  } else if (!result.receipt) {
    throw new Error('verify requires --receipt.');
  }
  return result;
}

export function validateIdentity({ version, source, starter }) {
  if (!versionPattern.test(version ?? '') || !sha.test(source ?? '') || !sha.test(starter ?? '')) {
    throw new Error('An exact version, npm source SHA and delivered starter SHA are required.');
  }
}

export function repositoryFromOrigin(origin) {
  const normalized = origin.startsWith('git@')
    ? origin.replace(/^git@([^:]+):/, 'ssh://git@$1/')
    : origin;
  const url = new URL(normalized);
  if (
    !['https:', 'ssh:'].includes(url.protocol) ||
    url.password ||
    (url.username && url.username !== 'git')
  ) {
    throw new Error('Use a credential-free GitHub origin URL.');
  }
  const parts = url.pathname
    .replace(/\.git\/?$/, '')
    .split('/')
    .filter(Boolean);
  if (
    parts.length !== 2 ||
    parts.some((part) => !/^[\w.-]+$/.test(part)) ||
    url.search ||
    url.hash
  ) {
    throw new Error('Cannot resolve GitHub repository from origin.');
  }
  const host = url.protocol === 'ssh:' ? githubHost(url.hostname) : url.host;
  const gh = `${host}/${parts.join('/')}`;
  return { url: `https://${gh}`, gh };
}

function githubHost(host) {
  if (host === 'github.com') {
    return host;
  }
  // Resolve SSH aliases locally without opening a connection.
  const config = execFileSync('ssh', ['-G', '-T', '--', `git@${host}`], { encoding: 'utf8' });
  if (!/^hostname (?:ssh\.)?github\.com$/im.test(config)) {
    throw new Error('Cannot verify the public GitHub hostname for the SSH origin.');
  }
  return 'github.com';
}
