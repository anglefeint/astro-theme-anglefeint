import test from 'node:test';
import assert from 'node:assert/strict';
import { URL, pathToFileURL, fileURLToPath } from 'node:url';
import process from 'node:process';
import socialImage from '../packages/theme/src/social-image.mjs';

test('social renderer retains Node dependency context without externalizing unrelated imports', () => {
  const routes = [];
  let update;
  socialImage().hooks['astro:config:setup']({
    config: { publicDir: pathToFileURL(process.cwd() + '/public/') },
    injectRoute: (value) => {
      routes.push(value);
    },
    updateConfig: (value) => {
      update = value;
    },
  });
  const plugin = update.vite.plugins[0];
  assert.deepEqual(
    routes.map((route) => route.pattern),
    ['/_social/[key].png', '/_social/[key].jpg', '/_social/custom/[key].jpg']
  );
  for (const route of routes.slice(0, 2)) {
    const resolved = plugin.resolveId('./render.mjs', route.entrypoint);
    assert.equal(resolved.external, true);
    assert.equal(
      resolved.id,
      new URL('../packages/theme/src/social/render.mjs', import.meta.url).href
    );
    assert.equal(plugin.resolveId('./render.mjs', '/another/project/endpoint.ts'), undefined);
    assert.equal(plugin.resolveId('satori', route.entrypoint), undefined);
  }
  const resolver = fileURLToPath(
    new URL('../packages/theme/src/social/resolve.mjs', import.meta.url)
  );
  for (const id of ['./inspect.mjs', './custom.mjs']) {
    assert.equal(plugin.resolveId(id, resolver).external, true);
    assert.equal(plugin.resolveId(id, '/elsewhere/resolve.mjs'), undefined);
  }
  assert.equal(plugin.resolveId('virtual:anglefeint-social'), '\0virtual:anglefeint-social');
});
