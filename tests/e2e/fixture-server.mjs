import { URL } from 'node:url';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export async function startFixtureServer() {
  const { directory } = JSON.parse(
    await readFile('tests/e2e/.generated-fragments-config.json', 'utf8')
  );
  const server = createServer(async (request, response) => {
    try {
      let url = new URL(request.url, 'http://localhost').pathname;
      if (url.endsWith('/')) {
        url += 'index.html';
      }
      const mime = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.svg': 'image/svg+xml',
      };
      response.setHeader('Content-Type', mime[path.extname(url)] ?? 'application/octet-stream');
      response.end(await readFile(path.join(directory, url)));
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  return { directory, server, origin };
}
