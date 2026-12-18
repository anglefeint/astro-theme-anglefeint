import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { currentGuides } from './doc-discovery.mjs';
import { checkReadmeLinks } from './check-readme-links.mjs';
import { STARTER_READMES } from './starter-manifest.mjs';
import { STARTER_SCRIPTS } from './starter-package.mjs';

const guides = currentGuides();
await checkReadmeLinks(process.cwd(), guides);
for (const file of STARTER_READMES) {
  const text = await readFile(file, 'utf8');
  assert.match(text, /--template anglefeint\/astro-theme-anglefeint#starter\b/, file);
  assert.match(text, /npx @anglefeint\/astro-theme@latest upgrade\b/, file);
  for (const [, command] of text.matchAll(/npm run ([\w:-]+)/g)) {
    assert.ok(
      Object.hasOwn(STARTER_SCRIPTS, command),
      `${file}: unknown starter command ${command}`
    );
  }
}
console.log(
  `Checked local links in ${guides.length} guides and commands in ${STARTER_READMES.length} starter READMEs.`
);
