import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { spotlightBeamGeometry } from '../packages/theme/src/effects/cyber-spotlight/beam-geometry.js';
import { parseSpotlightGradient, rasterizeSpotlight } from './lib/spotlight-texture.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, 'packages/theme/src/assets/theme/spotlight');
const css = await readFile(
  path.join(root, 'packages/theme/src/effects/cyber-spotlight/spotlight.css'),
  'utf8'
);
const stops = parseSpotlightGradient(css);
await mkdir(directory, { recursive: true });
for (const side of ['left', 'right']) {
  for (const width of [2048, 4096]) {
    const pixels = rasterizeSpotlight(spotlightBeamGeometry(side), stops, width);
    const bytes = await sharp(pixels.data, { raw: pixels }).png({ compressionLevel: 9 }).toBuffer();
    const file = `beam-${side}-${width}.png`;
    await writeFile(path.join(directory, file), bytes);
    console.log(`${file}: ${width}x${pixels.height}, ${bytes.length} bytes`);
  }
}
