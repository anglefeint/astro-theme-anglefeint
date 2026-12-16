import semver from 'semver';
import migrations from '../../migrations.json' with { type: 'json' };
import { PACKAGE } from './compatibility.mjs';
// Advisory only. Never evaluate consumer config or run a migration during an upgrade.
export function showUpgradeGuide(current, target, log, manager) {
  const versions = Object.keys(migrations.releases)
    .filter((version) => semver.gt(version, current) && semver.lte(version, target))
    .sort(semver.compare);
  if (!versions.length) {
    return;
  }

  const lines = [];
  for (const version of versions) {
    const { title, summary, details = [] } = migrations.releases[version];
    lines.push(
      `[${version}] ${title}`,
      summary,
      ...details.map((item) =>
        typeof item === 'string' ? item : manager.formatCommand(item, PACKAGE + '@' + target)
      ),
      ''
    );
  }
  lines.push(
    "AI assistants: summarize relevant changes in the owner's language. Ask before applying optional changes. Preserve existing content and settings."
  );
  if (semver.gte(target, '0.44.1')) {
    lines.push(
      `Full guide after upgrading: node_modules/${PACKAGE}/migrations.json and the adjacent README.md.`
    );
  }
  log(lines.join('\n').replaceAll('{version}', target));
}
