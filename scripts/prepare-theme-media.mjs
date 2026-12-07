// Maintainer-only regeneration; normal builds never require FFmpeg.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const ffmpeg = process.env.FFMPEG;
if (!ffmpeg)
  throw new Error('Set FFMPEG to a local executable; no project dependency is installed.');
const media = path.resolve('packages/theme/src/assets/theme');
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'anglefeint-media-'));
try {
  for (const name of ['theme-redqueen1.webp', 'theme-redqueen2.gif']) {
    const source = path.join(media, 'red-queen', name);
    const metadata = await sharp(source, { animated: true }).metadata();
    if (!metadata.delay?.length || !metadata.delay.every((delay) => delay === metadata.delay[0]))
      throw new Error('Variable frame delays require a new explicit encoding recipe.');
    const height = metadata.pageHeight;
    if (metadata.width % 2 || height % 2)
      throw new Error('Native video recipe requires even dimensions.');
    const raw = path.join(temporary, name + '.rgba');
    await fs.writeFile(raw, await sharp(source, { animated: true }).ensureAlpha().raw().toBuffer());
    const output = path.join(media, 'red-queen', name.replace(/\.[^.]+$/, '.mp4'));
    execFileSync(ffmpeg, [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      'rawvideo',
      '-pixel_format',
      'rgba',
      '-video_size',
      `${metadata.width}x${height}`,
      '-framerate',
      `1000/${metadata.delay[0]}`,
      '-i',
      raw,
      '-frames:v',
      String(metadata.pages),
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '16',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      '-video_track_timescale',
      '1000',
      output,
    ]);
    console.log(
      `${name}: ${(await fs.stat(source)).size} -> ${(await fs.stat(output)).size} bytes; ${metadata.pages} frames / ${metadata.delay.reduce((a, b) => a + b, 0)}ms`
    );
  }
  const source = path.join(media, 'avatars/matrix-typist.gif');
  const output = path.join(media, 'avatars/matrix-typist.webp');
  await sharp(source, { animated: true }).webp({ lossless: true, effort: 6 }).toFile(output);
  console.log(
    `matrix-typist.gif: ${(await fs.stat(source)).size} -> ${(await fs.stat(output)).size} bytes (lossless encoding)`
  );
} finally {
  await fs.rm(temporary, { recursive: true, force: true });
}
