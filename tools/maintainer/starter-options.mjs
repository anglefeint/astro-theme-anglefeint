export function parseArgs(argv) {
  const result = {
    checkOnly: false,
    push: false,
    allowAnyBranch: false,
    allowDirty: false,
    from: 'main',
    target: 'starter',
    help: false,
  };
  for (const arg of argv) {
    if (['--help', '-h'].includes(arg)) {
      result.help = true;
    } else if (arg === '--check') {
      result.checkOnly = true;
    } else if (arg === '--push') {
      result.push = true;
    } else if (arg === '--allow-any-branch') {
      result.allowAnyBranch = true;
    } else if (arg === '--allow-dirty') {
      result.allowDirty = true;
    } else if (arg.startsWith('--from=') && arg.length > 7) {
      result.from = arg.slice(7);
    } else if (arg.startsWith('--target=') && arg.length > 9) {
      result.target = arg.slice(9);
    } else {
      throw new Error('Unknown starter-sync argument: ' + arg);
    }
  }
  return result;
}

export function validateSyncBranches(sourceRef, targetBranch) {
  function normalize(ref) {
    return ref.replace(/^refs\/(?:heads|remotes)\//, '').replace(/^origin\//, '');
  }
  if (normalize(targetBranch) === 'main' || normalize(sourceRef) === normalize(targetBranch)) {
    throw new Error(
      '[maintainer:sync-starter] target must be a distribution branch distinct from the source, never main.'
    );
  }
}
