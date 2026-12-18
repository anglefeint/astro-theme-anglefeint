import { defaults } from './scaffold/project-config.mjs';
import { fileURLToPath } from 'node:url';
import { Buffer } from 'node:buffer';
import path from 'node:path';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

function check(result) {
  if (result.errors?.length) {
    throw new Error(result.errors.join('\n'));
  }
  return result;
}

export async function writeSearchIndex(index, outputPath) {
  // Pagefind 1.5.2's native writeFiles can return before Tokio flushes its files.
  // Transfer the completed bytes instead, and own the awaited write boundary.
  const { files } = check(await index.getFiles());
  const entryFile = files.find((file) => file.path === 'pagefind-entry.json');
  if (!entryFile) {
    throw new Error('Pagefind did not return pagefind-entry.json.');
  }
  const entry = JSON.parse(Buffer.from(entryFile.content).toString('utf8'));
  // addDirectory.page_count counts scanned files, including excluded pages.
  const languages = Object.keys(entry.languages);
  const count = Object.values(entry.languages).reduce(
    (total, language) => total + language.page_count,
    0
  );
  for (const file of files) {
    const destination = path.join(outputPath, file.path);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, file.content);
  }
  await writeFile(path.join(outputPath, 'anglefeint.json'), JSON.stringify({ languages }));
  return count;
}

/** Static search integration: the deployed site needs no Node process. */
export default function search({ enabled = defaults.theme.search.enabled } = {}) {
  let outDir;
  return {
    name: 'anglefeint-search',
    hooks: {
      'astro:config:done': ({ config }) => {
        outDir = config.outDir;
      },
      // Serve only the last local Pagefind build in dev. Never index unpublished dev pages.
      'astro:server:setup': ({ server }) => {
        if (!enabled) {
          return;
        }
        server.middlewares.use('/pagefind', async (req, res, next) => {
          const file = req.url.split('?')[0];
          if (!/^\/(?:[\w-]+\/)?[\w.-]+\.(?:js|json|pf_\w+|wasm|pagefind)$/.test(file)) {
            return next();
          }
          try {
            const bytes = await readFile(new URL('pagefind' + file, outDir));
            res.setHeader('Content-Type', searchContentType(file));
            res.end(bytes);
          } catch {
            next();
          }
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        if (!enabled) {
          return;
        }
        const pagefind = await import('pagefind');
        let index;
        try {
          ({ index } = check(
            await pagefind.createIndex({
              rootSelector: '[data-anglefeint-search]',
            })
          ));
          if (!index) {
            throw new Error('Pagefind did not create an index.');
          }
          check(await index.addDirectory({ path: fileURLToPath(dir) }));
          const outputPath = path.join(fileURLToPath(dir), 'pagefind');
          const count = await writeSearchIndex(index, outputPath);
          logger.info(`Indexed ${count} documents for search.`);
        } finally {
          if (index) {
            await index.deleteIndex();
          }
          await pagefind.close();
        }
      },
    },
  };
}

function searchContentType(file) {
  if (file.endsWith('.js')) {
    return 'text/javascript';
  }
  if (file.endsWith('.json')) {
    return 'application/json';
  }
  return 'application/octet-stream';
}
