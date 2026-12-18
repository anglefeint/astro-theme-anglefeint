// Maintainer acceptance: inspect the files a consumer actually receives.
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { STARTER_READMES } from './starter-manifest.mjs';
import matter from './parse-frontmatter.mjs';
import { checkReadmeLinks } from './check-readme-links.mjs';

export async function checkStarterGuidance(
  root,
  { read: readSource = readFile, exists = access } = {}
) {
  function read(file) {
    return readSource(path.join(root, file), 'utf8');
  }
  const pkg = JSON.parse(await read('package.json'));
  const files = ['AGENTS.md', 'CLAUDE.md', '.cursor/rules/00-repo.mdc'];
  const guide = await read('AGENTS.md');
  assert.match(await read('CLAUDE.md'), /^@AGENTS\.md$/m, 'Claude must import the shared guide');
  const cursor = matter(await read('.cursor/rules/00-repo.mdc'));
  assert.equal(cursor.data.alwaysApply, true, 'Cursor entry must always apply');
  assert.match(cursor.content, /AGENTS\.md/);
  for (const [, command] of guide.matchAll(/`npm run ([\w:-]+)/g)) {
    assert.ok(pkg.scripts[command], `AGENTS.md names an unavailable command: ${command}`);
  }
  assert.doesNotMatch(guide, /docs\/(?:AI_WORKFLOW|MAINTAINER_WORKFLOW)|npm run release:/);
  await checkReadmeLinks(root, files, { read: readSource, exists });
  for (const name of STARTER_READMES) {
    assert.ok((await read(name)).includes('AGENTS.md'));
  }
}
