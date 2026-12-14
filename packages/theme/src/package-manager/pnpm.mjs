export const pnpm = {
  name: 'pnpm',
  lockfile: 'pnpm-lock.yaml',
  view: (spec) => ['view', spec, '--json'],
  install: (spec) => ['add', spec, '--save-exact', '--ignore-scripts'],
  restore: ['install', '--frozen-lockfile', '--ignore-scripts'],
  check: ['exec', 'astro', 'check'],
  launch: (spec) => ['pnpm', 'dlx', spec],
  add: 'pnpm add',
  audit: 'pnpm audit',
};
