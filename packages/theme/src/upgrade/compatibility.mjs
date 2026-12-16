import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import semver from 'semver';
export const PROJECT_SCHEMA = 1;
export const PACKAGE = '@anglefeint/astro-theme';
export const UPGRADER = JSON.parse(
  await readFile(new URL('../../package.json', import.meta.url), 'utf8')
).version;
export async function installed(root, name = PACKAGE) {
  return JSON.parse(await readFile(path.join(root, 'node_modules', name, 'package.json'), 'utf8'))
    .version;
}

export async function inspectIntegrationProject(root) {
  const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
  if (pkg.anglefeint?.projectSchema !== PROJECT_SCHEMA) {
    throw new Error(
      'This is not a supported integration starter (projectSchema 1). For pre-0.27 projects, create a fresh starter and migrate site config, articles, music and images. No files were changed.'
    );
  }
  if (!pkg.dependencies?.[PACKAGE]) {
    throw new Error(`Missing dependency ${PACKAGE}.`);
  }
  const config = await readFile(path.join(root, 'astro.config.mjs'), 'utf8');
  if (!config.includes(`${PACKAGE}/integration`)) {
    throw new Error('The project must use the Anglefeint integration.');
  }
  await access(path.join(root, 'src/site.config.ts'));
  return pkg;
}

export async function preflight(root, manager, target, guide) {
  if (!/^(?:\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?|[a-zA-Z][a-zA-Z0-9-]*)$/.test(target)) {
    throw new Error('Target must be an exact version or npm dist-tag.');
  }
  const metadata = await manager.metadata(PACKAGE + '@' + target);

  validateTarget(metadata, target);
  const from = await installed(root);
  const astro = await installed(root, 'astro');
  const to = metadata.version;
  if (semver.gt(from, to)) {
    throw new Error('Automatic downgrades are not supported.');
  }
  if (!semver.satisfies(astro, metadata.peerDependencies?.astro ?? '*')) {
    guide(from, to);
    throw new Error(
      'Target requires Astro ' +
        metadata.peerDependencies.astro +
        '. Update Astro before retrying. No files changed.'
    );
  }
  return { from, to, astro };
}

function validateTarget(metadata, target) {
  if (
    metadata.name !== PACKAGE ||
    !semver.valid(metadata.version) ||
    semver.valid(metadata.version) !== metadata.version ||
    (semver.valid(target) && target !== metadata.version)
  ) {
    throw new Error('Unexpected package metadata.');
  }
  if (metadata.anglefeint?.projectSchema !== PROJECT_SCHEMA) {
    throw new Error('Target requires a different starter schema. No files changed.');
  }
  if (!semver.satisfies(process.versions.node, metadata.engines?.node ?? '*')) {
    throw new Error('Target requires a compatible Node.js version.');
  }
}
