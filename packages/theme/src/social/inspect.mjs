import sharp from 'sharp';

const formats = new Map([
  ['jpg', 'image/jpeg'],
  ['jpeg', 'image/jpeg'],
  ['png', 'image/png'],
  ['gif', 'image/gif'],
  ['webp', 'image/webp'],
  ['svg', 'image/svg+xml'],
  ['avif', 'image/avif'],
  ['tiff', 'image/tiff'],
  ['heic', 'image/heic'],
]);
export function imageType(format) {
  return formats.get(format?.toLowerCase());
}

const warned = new Set();
function warn(src, message) {
  const key = '[ogImage] ' + src + ' — ' + message;
  if (warned.has(key)) {
    return;
  }
  warned.add(key);
  console.warn(key);
}

// Advisory only. Do not crop, transcode or discard the author's image.
export function checkShareImage({ src, width, height, format }, bytes) {
  if (bytes >= 5_000_000) {
    warn(src, 'At least 5 MB. Reduce file size for X cards.');
  } else if (bytes > 1_000_000) {
    warn(src, 'Over 1 MB. Consider compressing this share image.');
  }
  if (width < 300 || height < 157 || width > 4096 || height > 4096) {
    warn(src, 'Outside the 300×157 to 4096×4096 range for large cards.');
  }
  if (width && height && Math.abs(width / height - 1200 / 630) > 0.2) {
    warn(
      src,
      'Wide cards may crop this image. Consider 1200×630 with important details near the center.'
    );
  }
  if (
    format &&
    !['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(imageType(format))
  ) {
    warn(src, 'Limited card support for ' + format + '. Consider JPEG or PNG.');
  }
}

export async function inspectPublicImage(src, bytes) {
  try {
    const meta = await sharp(bytes).metadata();
    const format = meta.format === 'heif' && meta.compression === 'av1' ? 'avif' : meta.format;
    const image = { src, width: meta.width, height: meta.pageHeight ?? meta.height, format };
    checkShareImage(image, bytes.length);
    return image;
  } catch {
    warn(src, 'Cannot read image metadata. Check the file before sharing.');
    return { src };
  }
}
