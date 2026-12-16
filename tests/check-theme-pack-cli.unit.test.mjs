import process from 'node:process';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const checker = resolve('scripts/check-theme-pack-cli.mjs');

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'theme-pack-check-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env, TMPDIR: cwd, TMP: cwd, TEMP: cwd, npm_config_offline: 'true' };
  return { cwd, env };
}

function check({ cwd, env }) {
  return spawnSync(process.execPath, [checker], { cwd, env, encoding: 'utf8' });
}

test('failed workspace pack removes its private npm cache', (t) => {
  const f = fixture(t);
  writeFileSync(join(f.cwd, 'package.json'), '{"name":"empty-fixture","private":true}');
  const result = check(f);
  assert.ok(result.status > 0);
  assert.deepEqual(
    readdirSync(f.cwd).filter((name) => name.startsWith('npm-cache-anglefeint-')),
    []
  );
});

test(
  'pack and archive failures retain exit status and leave user archives alone',
  {
    skip: process.platform === 'win32' && 'POSIX executable fixtures',
  },
  (t) => {
    const f = fixture(t);
    f.env.PATH = f.cwd + ':' + f.env.PATH;
    const archive = join(f.cwd, 'fixture.tgz');
    writeFileSync(archive, 'user');
    writeFileSync(
      join(f.cwd, 'npm'),
      `#!/bin/sh
case "$CASE" in
  command) echo "pack failed" >&2; exit 17 ;;
  empty) exit 0 ;;
  missing) echo "missing.tgz"; exit 0 ;;
esac
while [ "$#" -gt 0 ] && [ "$1" != "--pack-destination" ]; do shift; done
[ -n "$2" ] || exit 21
printf 'invalid' > "$2/fixture.tgz"
echo fixture.tgz
`,
      { mode: 0o755 }
    );
    writeFileSync(
      join(f.cwd, 'tar'),
      `#!/bin/sh
case "$CASE" in
  entries) echo '{}'; exit 0 ;;
  malformed) echo 'invalid'; exit 0 ;;
esac
echo "archive failed" >&2
exit 19
`,
      {
        mode: 0o755,
      }
    );
    for (const [scenario, status, error] of [
      ['command', 17, /pack failed/],
      ['empty', 1, /Failed to capture/],
      ['missing', 1, /not found/],
      ['archive', 19, /archive failed/],
      ['entries', 1, /Missing entries/],
      ['malformed', 1, /SyntaxError/],
    ]) {
      f.env.CASE = scenario;
      const result = check(f);
      assert.equal(result.status, status);
      assert.match(result.stderr, error);
      assert.equal(readFileSync(archive, 'utf8'), 'user');
      assert.deepEqual(readdirSync(f.cwd).sort(), ['fixture.tgz', 'npm', 'tar']);
    }
  }
);
