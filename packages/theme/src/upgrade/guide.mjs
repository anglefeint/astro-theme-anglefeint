import semver from 'semver';
import migrations from '../../migrations.json' with { type: 'json' };
import { PACKAGE } from './compatibility.mjs';
// Advisory only. Never evaluate consumer config or run a migration during an upgrade.
export function showUpgradeGuide(current, target, log, manager) {
  const versions = Object.keys(migrations.releases)
    .filter((version) => {
      const { until } = migrations.releases[version];
      return (
        semver.gt(version, current) &&
        semver.lte(version, target) &&
        (!until || semver.lt(target, until))
      );
    })
    .sort(semver.compare);
  if (!versions.length) {
    return;
  }

  const lines = [];
  for (const version of versions) {
    const { title, summary, details = [] } = migrations.releases[version];
    lines.push(
      `[${version}] ${title} — ${summary}`,
      ...details.map((item) =>
        typeof item === 'string' ? item : manager.formatCommand(item, PACKAGE + '@' + target)
      )
    );
  }
  lines.push(
    'AI assistants should explain relevant steps in the owner’s language, preserve content and settings, and ask before optional changes.'
  );
  if (semver.gte(target, '0.44.1')) {
    lines.push(`See node_modules/${PACKAGE}/migrations.json and README.md after upgrading.`);
  }
  log(lines.join('\n'));
}
