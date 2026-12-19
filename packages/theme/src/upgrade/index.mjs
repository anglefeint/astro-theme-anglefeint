import { planCovers, applyCovers } from './covers.mjs';
import process from 'node:process';
import { packageManager } from '../package-manager/index.mjs';
import {
  installed,
  inspectIntegrationProject,
  PACKAGE,
  preflight,
  PROJECT_SCHEMA,
  UPGRADER,
} from './compatibility.mjs';
import { showUpgradeGuide } from './guide.mjs';
import { guard, snapshot, finish, rollback } from './snapshot.mjs';

export async function upgradeProject({
  root = process.cwd(),
  target = 'latest',
  check = false,
  run,
  executeCommand,
  log = console.log,
} = {}) {
  await guard(root);
  const pkg = await inspectIntegrationProject(root);
  const manager = await packageManager(root, pkg, { run, executeCommand });
  function guide(from, to) {
    return showUpgradeGuide(from, to, log, manager);
  }
  const versions = await preflight(root, manager, target, guide);
  const { from, to } = versions;
  log(
    `Anglefeint ${from} -> ${to}; project schema ${PROJECT_SCHEMA}. Upgrader ${UPGRADER}; ${manager.name} ${manager.version}. User configuration and content are retained.`
  );
  const covers = await planCovers(root, to);
  if (covers.length) {
    log('Default covers eligible for refresh: ' + covers.map(({ name }) => name).join(', '));
  }
  if (check) {
    guide(from, to);
    return { version: to, changed: false };
  }
  const state = await snapshot(root, manager, versions, covers);
  log('Dependency backup: ' + state.backup);
  try {
    await manager.installExact(PACKAGE, to);
    const updated = await inspectIntegrationProject(root);
    if (updated.dependencies[PACKAGE] !== to || (await installed(root)) !== to) {
      throw new Error('Installed theme does not match ' + to);
    }
    await applyCovers(root, covers, log);
    await manager.runScript('doctor', { ANGLEFEINT_UPGRADE_ID: state.id });
  } catch (error) {
    const warning =
      'Do not deploy dist/ before rerunning ' +
      manager.name +
      ' run doctor. Backup: ' +
      state.backup;
    try {
      await rollback(root, state, manager);
    } catch (restoreError) {
      throw new Error(
        'Upgrade failed: ' +
          error.message +
          '. Recovery incomplete: ' +
          restoreError.message +
          '. ' +
          warning,
        { cause: error }
      );
    }
    throw new Error(
      'Upgrade failed; previous dependencies restored. ' + error.message + '. ' + warning,
      { cause: error }
    );
  }
  await finish(root, state);
  log('Upgrade and doctor completed. Deploy the rebuilt dist/ using your normal hosting workflow.');
  guide(from, to);
  return { version: to, changed: true, backup: state.backup };
}
