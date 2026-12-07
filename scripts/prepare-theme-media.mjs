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
  const clips = [];
  for (const name of ['theme-redqueen1.webp', 'theme-redqueen2.gif']) {
    const source = path.join(media, 'red-queen', name);
    const metadata = await sharp(source, { animated: true }).metadata();
    if (!metadata.delay?.length || !metadata.delay.every((delay) => delay === metadata.delay[0]))
      throw new Error('Variable frame delays require a new explicit encoding recipe.');
    const height = metadata.pageHeight;
    if (metadata.width % 2 || height % 2)
      throw new Error('Native video recipe requires even dimensions.');
    const raw = path.join(temporary, name + '.rgba');
    const pixels = await sharp(source, { animated: true }).ensureAlpha().raw().toBuffer();
    await fs.writeFile(raw, pixels);
    clips.push({ metadata, pixels });
    const output = path.join(media, 'red-queen', name.replace(/\.[^.]+$/, '.mp4'));
    execFileSync(ffmpeg, [
      '-y',
      '-xerror',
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
  // Default article delivery is one VFR film with the original cadence and a direct
  // cut between shots. No inserted hold or duplicate-frame high-FPS stream is needed.
  const [first, second] = clips;
  const width = first.metadata.width;
  const height = first.metadata.pageHeight;
  const frames = [first.pixels];
  const stride = second.metadata.width * second.metadata.pageHeight * 4;
  // Bake the second shot's former 5px CSS shift at the default 260px monitor size.
  const shift = Math.round((5 * height) / (((260 * 3) / 4 - 16) * 1.32));
  for (let index = 0; index < second.metadata.pages; index++) {
    const expanded = await sharp(second.pixels.subarray(index * stride, (index + 1) * stride), {
      raw: { width: second.metadata.width, height: second.metadata.pageHeight, channels: 4 },
    })
      .resize(width, height)
      .extend({ top: shift, bottom: 0, left: 0, right: 0, background: '#000' })
      .raw()
      .toBuffer({ resolveWithObject: true });
    // Extraction is a separate operation: Sharp applies extension after extraction
    // within a single pipeline, which would otherwise leave over-height raw frames.
    const frame = await sharp(expanded.data, { raw: expanded.info })
      .extract({ left: 0, top: 0, width, height })
      .raw()
      .toBuffer();
    if (frame.length !== width * height * 4) throw new Error('Unexpected combined frame size');
    frames.push(frame);
  }
  const combined = path.join(temporary, 'red-queen-combined.rgba');
  await fs.writeFile(combined, Buffer.concat(frames));
  const secondStart = first.metadata.pages * first.metadata.delay[0];
  const pts = `if(lt(N,${first.metadata.pages}),N*${first.metadata.delay[0]},${secondStart}+(N-${first.metadata.pages})*${second.metadata.delay[0]})`;
  const combinedOutput = path.join(media, 'red-queen/theme-redqueen.mp4');
  execFileSync(ffmpeg, [
    '-y',
    '-xerror',
    '-hide_banner',
    '-loglevel',
    'error',
    '-f',
    'rawvideo',
    '-pixel_format',
    'rgba',
    '-video_size',
    `${width}x${height}`,
    '-framerate',
    `1000/${second.metadata.delay[0]}`,
    '-i',
    combined,
    '-vf',
    `settb=1/1000,setpts='${pts}'`,
    '-fps_mode',
    'vfr',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '16',
    '-pix_fmt',
    'yuv420p',
    '-enc_time_base',
    '1:1000',
    '-video_track_timescale',
    '1000',
    '-movflags',
    '+faststart',
    combinedOutput,
  ]);
  console.log(
    `combined Red Queen: ${(await fs.stat(combinedOutput)).size} bytes; ${first.metadata.pages + second.metadata.pages} original frames; second shot starts ${secondStart}ms`
  );
  const source = path.join(media, 'avatars/matrix-typist.gif');
  const output = path.join(media, 'avatars/matrix-typist.webp');
  await sharp(source, { animated: true }).webp({ lossless: true, effort: 6 }).toFile(output);
  console.log(
    `matrix-typist.gif: ${(await fs.stat(source)).size} -> ${(await fs.stat(output)).size} bytes (lossless encoding)`
  );
} finally {
  await fs.rm(temporary, { recursive: true, force: true });
}
