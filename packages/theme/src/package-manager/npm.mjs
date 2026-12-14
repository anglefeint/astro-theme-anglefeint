export const npm = {
  name: 'npm',
  lockfile: 'package-lock.json',
  view: (spec) => ['view', spec, '--json'],
  install: (spec) => ['install', spec, '--save-exact', '--ignore-scripts'],
  restore: ['ci', '--ignore-scripts'],
  check: ['exec', '--offline', '--', 'astro', 'check'],
  launch: (spec) => ['npx', spec],
  add: 'npm install',
  audit: 'npm audit',
};
