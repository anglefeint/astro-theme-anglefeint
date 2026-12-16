import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
export async function buildFutureTheme(root, temp, npm) {
  // An isolated future package adds a menu/button/page; no production feature is added.
  const future = path.join(temp, 'future-theme');
  await mkdir(future);
  await cp(path.join(root, 'packages/theme/src'), path.join(future, 'src'), { recursive: true });
  await cp(path.join(root, 'packages/theme/tsconfig.json'), path.join(future, 'tsconfig.json'));
  const futureManifest = JSON.parse(
    await readFile(path.join(root, 'packages/theme/package.json'), 'utf8')
  );
  const [major, minor] = futureManifest.version.split('.').map(Number);
  futureManifest.version = `${major}.${minor + 2}.0`;
  await writeFile(path.join(future, 'package.json'), JSON.stringify(futureManifest));
  const integration = path.join(future, 'src/integration.mjs');
  await writeFile(
    integration,
    (await readFile(integration, 'utf8')).replace(
      'export const STANDARD_ROUTES = [',
      "export const STANDARD_ROUTES = [\n  ['/[lang]/code-lab', '[lang]/code-lab.astro'],"
    )
  );
  for (const [template, destination] of [
    ['page.astro', 'routes/[lang]/code-lab.astro'],
    ['component.astro', 'components/CodeLab.astro'],
    ['code-lab.ts', 'utils/code-lab.ts'],
  ]) {
    await cp(
      path.join(root, `tests/fixtures/future-code-lab/${template}.template`),
      path.join(future, 'src', destination)
    );
  }
  for (const [relative, from, to] of [
    [
      'project/schema.ts',
      'enableDecoderPage: boolean;',
      'enableDecoderPage: boolean;\n    enableCodeLab: boolean;',
    ],
    [
      'project/defaults.ts',
      'enableDecoderPage: true,',
      'enableDecoderPage: true,\n    enableCodeLab: true,',
    ],
    ['project/defaults.ts', 'blogPageSize: 10,', 'blogPageSize: 11,'],
  ]) {
    const filename = path.join(future, 'src', relative);
    const original = await readFile(filename, 'utf8');
    assert(original.includes(from), `Future fixture patch missing: ${from}`);
    await writeFile(filename, original.replace(from, to));
  }
  const header = path.join(future, 'src/components/shared/CommonHeader.astro');
  await writeFile(
    header,
    (await readFile(header, 'utf8'))
      .replace(
        'const frontierItems = [',
        "const frontierItems = [\n  ...(THEME_CONFIG.theme.enableCodeLab ? [{ label: 'Code Lab', href: alternatePathForLocale(locale, '/code-lab/') }] : []),"
      )
      .replace(
        "import FrontierMenu from './FrontierMenu.astro';",
        "import FrontierMenu from './FrontierMenu.astro';\nimport { THEME_CONFIG } from '@anglefeint/user-config';"
      )
  );
  const nextPack = JSON.parse(await npm(['pack', '--json', '--pack-destination', temp], future));
  const archive = await readFile(path.join(temp, nextPack[0].filename));
  const integrity = 'sha512-' + createHash('sha512').update(archive).digest('base64');
  return { futureManifest, archive, integrity };
}

export function createFixtureRegistry({ futureManifest, archive, integrity }) {
  const server = createServer(async (req, res) => {
    try {
      if (req.url === '/theme.tgz') {
        res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
        res.end(archive);
        return;
      }
      if (decodeURIComponent(req.url.split('?')[0]).startsWith('/@anglefeint/astro-theme')) {
        const address = server.address();
        const version = {
          ...futureManifest,
          dist: { tarball: `http://127.0.0.1:${address.port}/theme.tgz`, integrity },
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            name: futureManifest.name,
            'dist-tags': { latest: version.version },
            versions: { [version.version]: version },
          })
        );
        return;
      }
      // Dependency requests retain npm's normal upstream; only our unpublished fixture is local.
      const upstream = await fetch(`https://registry.npmjs.org${req.url}`, {
        method: req.method,
        ...(req.method === 'POST'
          ? {
              body: await new Promise((resolve) => {
                const chunks = [];
                req.on('data', (c) => chunks.push(c));
                req.on('end', () => resolve(Buffer.concat(chunks)));
              }),
              headers: req.headers,
            }
          : {}),
      });
      res.writeHead(upstream.status, {
        'Content-Type': upstream.headers.get('content-type') ?? 'application/json',
      });
      res.end(Buffer.from(await upstream.arrayBuffer()));
    } catch (error) {
      res.writeHead(500);
      res.end(String(error));
    }
  });
  return server;
}
