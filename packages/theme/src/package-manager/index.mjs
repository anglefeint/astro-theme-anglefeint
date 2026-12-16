import { detect } from './detect.mjs';
import { execute } from './execute.mjs';

export async function packageManager(root, pkg, options = {}) {
  const { adapter, version } = await detect(root, pkg, options);
  const { name, lockfile } = adapter;
  function invoke(args, env) {
    return options.run ? options.run(args, root, env) : execute(name, args, root, env);
  }
  return {
    name,
    version,
    lockfile,
    async metadata(spec) {
      if (adapter.metadata) {
        return adapter.metadata(spec, invoke);
      }
      return JSON.parse(await invoke(adapter.view(spec)));
    },
    installExact: (pkg, v) => invoke(adapter.install(pkg + '@' + v)),
    restore: () => invoke(adapter.restore),
    check: () => invoke(adapter.check),
    runScript: (script, env) => invoke(['run', script], env),
    launch: (spec, args) => {
      const [binary, ...prefix] = adapter.launch(spec);
      return execute(binary, [...prefix, ...args], root);
    },
    formatCommand({ command, args = [] }, spec) {
      switch (command) {
        case 'theme':
          return [...adapter.launch(spec), ...args].join(' ');
        case 'install':
          return name + ' install';
        case 'add':
          return [adapter.add, ...args].join(' ');
        case 'audit':
          return adapter.audit;
        case 'run':
          return [name, 'run', ...args].join(' ');
        default:
          throw new Error('Unsupported guide operation: ' + command);
      }
    },
  };
}
