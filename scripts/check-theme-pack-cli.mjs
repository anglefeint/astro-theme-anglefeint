#!/usr/bin/env node

import { readdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';

import coverHistory from '../packages/theme/src/upgrade/cover-history.json' with { type: 'json' };

const requiredEntries = [
  'package/src/upgrade/cover-history.json',
  'package/src/upgrade/covers.mjs',
  ...Object.keys(coverHistory).map((name) => 'package/src/assets/blog/default-covers/' + name),
  'package/tsconfig.json',
  'package/src/integration.mjs',
  'package/src/search.mjs',
  'package/src/search/client.js',
  'package/src/scripts/webmcp/search.js',
  'package/src/routes/[lang]/dldata/[...record].astro',
  'package/src/covers/prepare.mjs',
  'package/src/covers/project.mjs',
  'package/src/utils/article-author.ts',
  'package/src/utils/article-paths.ts',
  'package/src/scripts/blogpost/motion.js',
  'package/src/utils/blog-pagination.ts',
  'package/src/scripts/link-sharing.js',
  'package/src/scripts/share-menu.js',
  'package/src/scripts/fragments/share-menu.js',
  'package/src/scripts/fragments/share-menu-frame.js',
  'package/src/styles/share-menu-fragments.css',
  'package/src/effects/red-queen/red-queen.js',
  'package/src/assets/theme/red-queen/theme-redqueen.mp4',
  'package/src/assets/theme/red-queen/theme-redqueen1.mp4',
  'package/src/assets/theme/red-queen/theme-redqueen2.mp4',
  'package/src/assets/theme/avatars/matrix-typist.webp',
  'package/src/assets/theme/avatars/matrix-typist-idle-1x.webp',
  'package/src/assets/theme/avatars/matrix-typist-idle-2x.webp',
  'package/src/styles/matrix-typist-idle.css',
  'package/src/covers/edges.mjs',
  'package/src/scripts/music/controller.js',
  'package/src/covers/fragment-sources.mjs',
  'package/src/covers/fragment-markdown.mjs',
  'package/src/covers/fragment-render.mjs',
  'package/src/covers/responsive.mjs',
  'package/src/covers/types.d.ts',
  'package/src/utils/fragment-html.ts',
  'package/src/covers/integration.mjs',
  'package/src/covers/virtual.d.ts',
  'package/src/utils/blog-cover.ts',
  'package/src/integration.d.mts',
  'package/migrations.json',
  'package/src/upgrade/index.mjs',
  'package/src/package-manager/index.mjs',
  'package/src/cli.mjs',
  'package/src/project/defaults.ts',
  'package/src/project/schema.ts',
  'package/src/project/config/theme.ts',
  'package/src/project/i18n/runtime.ts',
  'package/src/project/i18n/messages.ts',
  'package/src/project/i18n/posts.ts',
  'package/src/i18n/messages.ts',
  'package/src/routes/[lang]/about.astro',
  'package/src/routes/[lang]/decoder.astro',
  'package/src/routes/[lang]/terminal/[id].json.ts',
  'package/src/routes/[lang]/fragments/index/[revision].json.ts',
  'package/src/utils/fragment-index.ts',
  'package/src/scripts/fragment-links.js',
  'package/src/sitemap.mjs',
  'package/src/cli-new-post.mjs',
  'package/src/cli-new-page.mjs',
  'package/src/scaffold/new-post.mjs',
  'package/src/scaffold/new-page.mjs',
  'package/src/project/dl-topics.mjs',
  ...readdirSync('packages/theme/src/data').map((name) => `package/src/data/${name}`),
  'package/src/scaffold/shared.mjs',
  'package/src/scaffold/project-config.mjs',
  'package/src/machine-readable.mjs',
  'package/src/machine-readable.d.mts',
  'package/src/machine/content.mjs',
  'package/src/machine/generate.mjs',
  'package/src/machine/agents.mjs',
  'package/src/scripts/ard/index.js',
  'package/src/scripts/ard/blog.js',
  'package/src/scripts/ard/fragments.js',
  'package/src/scripts/ard/dldata.js',
  'package/src/scripts/webmcp/names.js',
  'package/src/scripts/webmcp/index.js',
  'package/src/scripts/webmcp/content.js',
  'package/src/scripts/webmcp/dldata.js',
  'package/src/scripts/webmcp/tool.js',
  'package/src/components/about/AboutContents.astro',
  'package/src/components/about/AboutWindowControls.astro',
  'package/src/scripts/about/window.js',
  'package/src/styles/about/window.css',
  'package/src/scripts/blogpost/section-links.js',
  'package/src/components/shared/FrontierMenu.astro',
  'package/src/effects/matrix-rain/matrix-rain.js',
  'package/src/effects/matrix-rain/matrix-rain.d.ts',
  'package/src/effects/matrix-rain/glyphs.js',
  'package/src/effects/signal-loading/SignalLoading.astro',
  'package/src/effects/cyber-spotlight/CyberSpotlight.astro',
  'package/src/effects/cyber-rain/CyberRain.astro',
  'package/src/effects/cyber-rain/cyber-rain.js',
  'package/src/effects/cyber-rain/cyber-rain.d.ts',
  'package/src/effects/cyber-dust/CyberDust.astro',
  'package/src/effects/cyber-dust/cyber-dust.js',
  'package/src/effects/cyber-dust/cyber-dust.d.ts',
  'package/src/effects/ai-background/AiBackground.astro',
  'package/src/effects/ai-background/ai-background.css',
  'package/src/effects/ai-background/ai-network.js',
  'package/src/effects/ai-background/ai-network.d.ts',
  'package/src/effects/network-backdrop/NetworkBackdrop.astro',
  'package/src/effects/network-backdrop/network-backdrop.css',
  'package/src/effects/network-backdrop/network-background.js',
  'package/src/effects/network-backdrop/network-background.d.ts',
  'package/src/effects/network-backdrop/entry.js',
  'package/src/effects/network-backdrop/entry.d.ts',
  'package/src/effects/red-queen/RedQueen.astro',
  'package/src/effects/red-queen/red-queen.js',
  'package/src/effects/red-queen/red-queen.css',
  'package/src/effects/red-queen/red-queen.d.ts',
  ...[
    'key-button/KeyButton.astro',
    'key-button/key-button.js',
    'key-button/key-button.css',
    'key-button/key-button.d.ts',
    'blink-cursor/BlinkCursor.astro',
    'blink-cursor/cursor.js',
    'blink-cursor/cursor.css',
    'blink-cursor/cursor.d.ts',
    'startup-text/StartupText.astro',
    'startup-text/startup-text.js',
    'startup-text/startup-text.css',
    'startup-text/startup-text.d.ts',
    'startup-text/model.js',
    'startup-text/model.d.ts',
    'hidden-signal/HiddenSignal.astro',
    'hidden-signal/hidden-signal.js',
    'hidden-signal/hidden-signal.css',
    'hidden-signal/hidden-signal.d.ts',
    'cyber-environment/CyberEnvironment.astro',
    'cyber-environment/environment.js',
    'cyber-environment/environment.css',
    'cyber-environment/environment.d.ts',
    'cyber-environment/layers.js',
    'cyber-environment/layers.d.ts',
  ].map((file) => `package/src/effects/${file}`),
  'package/src/effects/white-rabbit/WhiteRabbit.astro',
  'package/src/effects/white-rabbit/white-rabbit.js',
  'package/src/effects/white-rabbit/white-rabbit.d.ts',
  'package/src/utils/about-sections.ts',
];

const cliEntries = ['package/src/cli-new-post.mjs', 'package/src/cli-new-page.mjs'];

class CheckFailure extends Error {
  constructor(status) {
    super('Theme pack check failed');
    this.status = status;
  }
}

function main() {
  const cacheDir = mkdtempSync(join(tmpdir(), 'npm-cache-anglefeint-'));
  try {
    const tarball = packTheme(cacheDir);
    const missing = missingEntries(tarball);
    const missingShebang = cliEntries.filter((entry) => {
      const packedFile = run('tar', ['-xOf', tarball, entry]).stdout ?? '';
      return !packedFile.startsWith('#!/usr/bin/env node');
    });

    reportMissing('entries', missing);
    reportMissing('node shebang', missingShebang);
    console.log('Theme tarball CLI check passed.');
  } finally {
    rmSync(cacheDir, { force: true, recursive: true });
  }
}

function packTheme(cacheDir) {
  const pack = run(
    'npm',
    ['pack', '--workspace', '@anglefeint/astro-theme', '--silent', '--pack-destination', cacheDir],
    {
      env: { ...process.env, npm_config_cache: cacheDir },
    }
  );

  const log = (pack.stdout ?? '').trim().split('\n');
  const name = log.at(-1).trim();
  if (!name) {
    console.error('Failed to capture npm pack tarball name.');
    throw new CheckFailure(1);
  }

  const tarball = join(cacheDir, basename(name));
  if (!existsSync(tarball)) {
    console.error(`Packed tarball not found: ${name}`);
    throw new CheckFailure(1);
  }

  return tarball;
}

function missingEntries(tarball) {
  const list = run('tar', ['-tf', tarball]).stdout ?? '';
  const entries = new Set(list.split(/\r?\n/));
  const packedManifest = JSON.parse(run('tar', ['-xOf', tarball, 'package/package.json']).stdout);
  const aboutExport = packedManifest.exports?.['./utils/about-sections'];
  const missing = requiredEntries.filter((entry) => !entries.has(entry));
  if (typeof aboutExport !== 'string' || !entries.has(`package/${aboutExport.slice(2)}`)) {
    missing.push('resolvable ./utils/about-sections export');
  }

  return missing;
}

function reportMissing(label, entries) {
  if (!entries.length) {
    return;
  }
  console.error(`Theme tarball CLI check failed. Missing ${label}:`);
  for (const entry of entries) {
    console.error(`- ${entry}`);
  }
  throw new CheckFailure(1);
}

function run(cmd, args, options = {}) {
  const winCommand =
    process.platform === 'win32' && cmd === 'npm'
      ? ['cmd.exe', ['/d', '/s', '/c', 'npm', ...args]]
      : [cmd, args];
  const [executable, finalArgs] = winCommand;
  const result = spawnSync(executable, finalArgs, {
    encoding: 'utf8',
    stdio: options.stdio ?? 'pipe',
    cwd: options.cwd ?? process.cwd(),
    env: options.env ?? process.env,
  });

  if (result.status !== 0) {
    const stderr = result.stderr?.trim();
    const stdout = result.stdout?.trim();
    if (stderr) {
      console.error(stderr);
    }
    if (stdout) {
      console.error(stdout);
    }
    throw new CheckFailure(result.status ?? 1);
  }

  return result;
}

try {
  main();
} catch (error) {
  if (!(error instanceof CheckFailure)) {
    throw error;
  }
  process.exitCode = error.status;
}
