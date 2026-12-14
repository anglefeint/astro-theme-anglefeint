#!/usr/bin/env node
import process from 'node:process';
import { upgradeProject } from './upgrade/index.mjs';
import { inspectIntegrationProject, PACKAGE } from './upgrade/compatibility.mjs';
import { packageManager } from './package-manager/index.mjs';
import { guard, recover } from './upgrade/snapshot.mjs';

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'data') {
    const { initData, DATA_INIT_USAGE } = await import('./scaffold/data-init.mjs');
    if (
      (args.length === 1 || (args.length === 2 && args[0] === 'init')) &&
      ['--help', '-h'].includes(args.at(-1))
    ) {
      console.log(DATA_INIT_USAGE);
      return;
    }
    if (args[0] !== 'init' || args.length > 2 || (args.length === 2 && args[1] !== '--dry-run'))
      throw new Error(DATA_INIT_USAGE);
    await initData({ dryRun: args.includes('--dry-run') });
    return;
  }
  if (command === 'config') {
    const { splitConfig, CONFIG_SPLIT_USAGE } = await import('./scaffold/config-split.mjs');
    if (
      (args.length === 1 && ['--help', '-h'].includes(args[0])) ||
      (args[0] === 'split' && args.length === 2 && ['--help', '-h'].includes(args[1]))
    ) {
      console.log(CONFIG_SPLIT_USAGE);
      return;
    }
    if (args[0] !== 'split' || args.slice(1).some((arg) => arg !== '--dry-run') || args.length > 2)
      throw new Error(CONFIG_SPLIT_USAGE);
    await splitConfig({ dryRun: args.includes('--dry-run') });
    return;
  }
  if (command === 'prepare-covers') {
    if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
      console.log('Usage: astro-theme prepare-covers [--check]');
      return;
    }
    if (args.some((arg) => arg !== '--check') || new Set(args).size !== args.length)
      throw new Error('Usage: astro-theme prepare-covers [--check]');
    const { prepareProjectCovers } = await import('./covers/project.mjs');
    const result = await prepareProjectCovers({ check: args.includes('--check') });
    console.log(
      `[covers] ${result.encoded} generated, ${result.reused} reused. Commit src/assets/blog/covers/ with your originals.`
    );
    return;
  }
  if (command === 'new-fragment') {
    const { newFragment } = await import('./scaffold/new-fragment.mjs');
    await newFragment(args);
    return;
  }
  if (!command || command === '--help' || command === 'help') {
    console.log(
      'Usage: astro-theme upgrade [--to <version|tag>] [--check]\n       astro-theme upgrade --recover [confirmation]\n       astro-theme config split [--dry-run]\n       astro-theme data init [--dry-run]\n       astro-theme doctor\n       astro-theme prepare-covers [--check]\n       astro-theme new-fragment [--locales en,zh]\nUpgrade entry: npx @anglefeint/astro-theme@latest upgrade'
    );
    return;
  }
  if (command === 'doctor') {
    if (args.length) throw new Error('doctor takes no arguments.');
    await guard(process.cwd(), true);
    const manager = await packageManager(
      process.cwd(),
      await inspectIntegrationProject(process.cwd()),
      { strict: false }
    );
    const { prepareProjectCovers } = await import('./covers/project.mjs');
    // Local and CI doctor use the same preparation policy as normal builds.
    // Explicit prepare-covers --check remains the read-only validation entry.
    await prepareProjectCovers();
    process.stdout.write(await manager.check());
    process.stdout.write(await manager.runScript('build'));
    // Source validation is shipped with the package, not copied into the starter.
    const { loadProjectModule } = await import('./scaffold/project-config.mjs');
    const { resolve } = await import('node:path');
    const config = await loadProjectModule(resolve('src/site.config.ts'));
    if (config.THEME_CONFIG.theme.enableAboutPage)
      await import('./scaffold/check-about-runtime.mjs');
    return;
  }
  if (command === 'upgrade-latest' && args[0] !== '--recover') {
    const root = process.cwd();
    await guard(root);
    const manager = await packageManager(root, await inspectIntegrationProject(root));
    process.stdout.write(await manager.launch(PACKAGE + '@latest', ['upgrade', ...args]));
    return;
  }
  if (['upgrade', 'upgrade-latest'].includes(command) && args[0] === '--recover') {
    if (args.length > 2) throw new Error('Usage: upgrade --recover [confirmation]');
    await recover(process.cwd(), args[1] ?? true, console.log);
    return;
  }
  if (command !== 'upgrade') throw new Error(`Unknown command: ${command}`);
  let target = 'latest';
  let check = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--check') check = true;
    else if (args[i] === '--to' && args[i + 1]) target = args[++i];
    else throw new Error(`Unknown or incomplete option: ${args[i]}`);
  }
  await upgradeProject({ target, check });
}
main().catch((error) => {
  console.error(`[anglefeint] ${error.message}`);
  process.exitCode = 1;
});
