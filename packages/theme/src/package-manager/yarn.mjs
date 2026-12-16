export const classic = {
  name: 'yarn',
  lockfile: 'yarn.lock',

  async metadata(spec, invoke) {
    async function inspect(query) {
      const output = await invoke(['info', query, '--json']);
      const packet = output
        .trim()
        .split(/\r?\n/)
        .map((line) => JSON.parse(line))
        .find((entry) => entry.type === 'inspect');
      if (!packet) {
        throw new Error('Yarn Classic returned no package metadata.');
      }
      return packet.data;
    }
    const result = await inspect(spec);
    // Classic returns the dist-tag literally as version when given a tag.
    const tag = spec.slice(spec.lastIndexOf('@') + 1);
    const resolved = result?.['dist-tags']?.[tag];
    return resolved ? inspect(spec.slice(0, spec.lastIndexOf('@') + 1) + resolved) : result;
  },
  install: (spec) => ['add', spec, '--exact', '--ignore-scripts', '--non-interactive'],
  restore: ['install', '--frozen-lockfile', '--ignore-scripts', '--non-interactive'],
  check: ['run', 'astro', 'check'],
  // Classic has no dlx. Only use npx to launch a separate CLI.
  launch: (spec) => ['npx', spec],
  add: 'yarn add',
  audit: 'yarn audit',
};
export const modern = {
  ...classic,
  metadata: undefined,
  view: (spec) => ['npm', 'info', spec, '--json'],
  install: (spec) => ['add', spec, '--exact', '--mode=skip-build'],
  restore: ['install', '--immutable', '--mode=skip-build'],
  launch: (spec) => ['yarn', 'dlx', '-p', spec, 'astro-theme'],
  audit: 'yarn npm audit',
};
