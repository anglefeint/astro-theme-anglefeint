import { readFileSync } from 'node:fs';

// The starter's static JSON imports are the distribution list. Never parse a user's files here.
const entry = readFileSync(new URL('./dl-data.ts.template', import.meta.url), 'utf8');
export const dataSeeds = Array.from(
  entry.matchAll(/^import\s+\w+\s+from\s+['"]\.\/dl-data\/([a-z0-9-]+)\.json['"]/gm),
  ([, name]) => name
);
if (!dataSeeds.length || new Set(dataSeeds).size !== dataSeeds.length) {
  throw new Error('Invalid DL Data starter imports.');
}
