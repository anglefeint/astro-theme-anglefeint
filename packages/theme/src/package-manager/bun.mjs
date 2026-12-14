export const bun = {
  name: 'bun',
  lockfile: 'bun.lock',
  view: (spec) => ['info', spec, '--json'],
  install: (spec) => ['add', spec, '--exact', '--ignore-scripts'],
  restore: ['install', '--frozen-lockfile', '--ignore-scripts'],
  check: ['run', 'astro', 'check'],
  launch: (spec) => ['bun', 'x', '--package', spec, 'astro-theme'],
  add: 'bun add',
  audit: 'bun audit',
};
