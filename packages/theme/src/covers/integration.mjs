import { defaults } from '../scaffold/project-config.mjs';
import { mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { digest } from './cache.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareCoverEdges } from './edges.mjs';
import { prepareCardTones } from './card-tones.mjs';
import { prepareCovers, coverData, coverFiles } from './prepare.mjs';
import markdown from '../markdown.mjs';
import { fragmentImagePlugin } from './fragment-markdown.mjs';

const virtualId = 'virtual:anglefeint-blog-covers';

export default function blogCovers({
  mathEnabled,
  fragmentsEnabled = defaults.theme.fragments.enabled,
} = {}) {
  const runtime = { fragmentsEnabled };
  return {
    name: 'anglefeint-blog-covers',
    hooks: {
      'astro:config:setup': async ({ config, command, updateConfig, logger }) => {
        runtime.base = config.base;
        const state = await prepareCovers({
          root: fileURLToPath(config.root),
          srcDir: fileURLToPath(config.srcDir),
          publicDir: config.publicDir ? fileURLToPath(config.publicDir) : undefined,
          base: config.base,
          // Normal development and builds prepare project-owned assets. Config
          // sync remains read-only; the explicit prepare-covers --check does too.
          check: !['dev', 'build'].includes(command),
          fragmentsEnabled,
        });
        if (['dev', 'build'].includes(command)) {
          await prepareCoverEdges(state);
          await prepareCardTones(state);
        }

        runtime.state = state;
        runtime.data = coverData(state, config.base);
        if (state.encoded) {
          logger.info(
            `Prepared ${state.encoded} persistent cover variants; commit src/assets/blog/covers/.`
          );
        }
        updateConfig({
          markdown: {
            processor: markdown({
              enabled: mathEnabled,
              fragmentImages: fragmentImagePlugin(() => runtime.data),
            }),
          },
          vite: { plugins: [manifestPlugin(runtime)] },
        });
      },
      'astro:server:setup': ({ server, logger }) => setupServer(runtime, server, logger),
      'astro:build:done': ({ dir }) => copyFiles(runtime.state, dir),
    },
  };
}

function manifestPlugin(runtime) {
  return {
    name: 'anglefeint-cover-manifest',
    resolveId(id) {
      if (id === virtualId) {
        return '\0' + id;
      }
    },
    load(id) {
      if (id === '\0' + virtualId) {
        return `export default ${JSON.stringify(runtime.data)};`;
      }
    },
  };
}

function setupServer(runtime, server, logger) {
  let timer,
    disposed = false,
    queue = Promise.resolve();
  serveCovers(runtime, server);
  function changed(event, file) {
    const { state } = runtime;
    if (disposed || !['add', 'change', 'unlink'].includes(event)) {
      return;
    }
    const relative = path.relative(state.srcDir, file).replaceAll('\\', '/');
    const known = Object.keys(state.manifest.sources).some(
      (key) => path.resolve(state.root, key) === path.resolve(file)
    );
    if (
      !known &&
      !/^content\/(?:blog|fragments)\/.*\.mdx?$/.test(relative) &&
      !/^assets\/blog\/(?:default-covers\/|covers\/originals\/|covers\/generated\/|covers\/manifest\.json$)/.test(
        relative
      )
    ) {
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      queue = queue.then(refresh).catch((error) => logger.error(error.message));
    }, 100);
  }
  async function refresh() {
    const { state, base, fragmentsEnabled } = runtime;
    if (disposed) {
      return;
    }
    const updated = await prepareCovers({
      root: state.root,
      srcDir: state.srcDir,
      publicDir: state.publicDir,
      base,
      fragmentsEnabled,
    });
    await prepareCoverEdges(updated);
    await prepareCardTones(updated);
    const updatedData = coverData(updated, base);
    const differs =
      updated.encoded > 0 || JSON.stringify(updatedData) !== JSON.stringify(runtime.data);
    runtime.state = updated;
    runtime.data = updatedData;
    if (!disposed && differs) {
      const module = server.moduleGraph.getModuleById('\0' + virtualId);
      if (module) {
        server.moduleGraph.invalidateModule(module);
      }
      server.ws.send({ type: 'full-reload' });
    }
  }
  server.watcher.add([runtime.state.srcDir, runtime.state.publicDir]);
  server.watcher.on('all', changed);
  server.httpServer?.once('close', () => {
    disposed = true;
    clearTimeout(timer);
    server.watcher.off('all', changed);
  });
}

function serveCovers(runtime, server) {
  const prefix = `${runtime.base.replace(/\/$/, '')}/_blog-covers/`;
  server.middlewares.use((req, res, next) => {
    const { state } = runtime;
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
    if (!pathname.startsWith(prefix) || !['GET', 'HEAD'].includes(req.method)) {
      return next();
    }
    const name = pathname.slice(prefix.length);
    const item = filesFor(state).find((item) => item.file === name);
    if (!item) {
      return next();
    }
    readFile(filePath(state, item))
      .then((bytes) => {
        res.setHeader('Content-Type', 'image/webp');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Content-Length', bytes.length);
        res.end(req.method === 'HEAD' ? undefined : bytes);
      })
      .catch(next);
  });
}

async function copyFiles(state, dir) {
  const directory = path.join(fileURLToPath(dir), '_blog-covers'),
    files = filesFor(state);
  if (!files.length) {
    return;
  }
  await mkdir(directory, { recursive: true });
  const outputRoot = await realpath(fileURLToPath(dir));
  const relative = path.relative(outputRoot, await realpath(directory));
  if (
    !relative ||
    relative === '..' ||
    relative.startsWith('..' + path.sep) ||
    path.isAbsolute(relative)
  ) {
    throw new Error('[covers] Output directory escapes the build destination.');
  }
  for (const variant of files) {
    const bytes = await readFile(filePath(state, variant));
    if (digest(bytes) !== variant.sha256) {
      throw new Error('[covers] A variant changed during build; prepare covers again.');
    }
    const target = path.join(directory, variant.file);
    try {
      await writeFile(target, bytes, { flag: 'wx' });
    } catch (error) {
      if (error.code !== 'EEXIST' || !(await readFile(target)).equals(bytes)) {
        throw new Error(`[covers] Refusing to overwrite output: ${target}`, { cause: error });
      }
    }
  }
}

function filesFor(state) {
  return [...coverFiles(state), ...(state.edgeFiles ?? []), ...(state.cardFiles ?? [])];
}

function filePath(state, item) {
  return path.join(item.directory ?? state.generated, item.file);
}
