import path from 'node:path';
import { realpathSync } from 'node:fs';
import { responsiveImage } from '../covers/responsive.mjs';
import type { ImageManifest } from '../covers/types';

function resolveCover(
  data: Pick<ImageManifest, 'root' | 'posts' | 'sources'>,
  filePath: string | undefined
) {
  let key: string | undefined;
  if (filePath) {
    try {
      key = path
        .relative(data.root, realpathSync(path.resolve(data.root, filePath)))
        .replaceAll('\\', '/');
    } catch {
      /* Synthetic callers can still render their supplied original URL. */
    }
  }
  return key ? data.sources[data.posts[key]] : undefined;
}

export function blogCover(
  data: Pick<ImageManifest, 'root' | 'posts' | 'sources'>,
  filePath: string | undefined,
  original: { src: string; width: number; height: number },
  withEdges = false
) {
  return (
    responsiveImage(resolveCover(data, filePath), withEdges) ?? {
      src: original.src,
      width: original.width,
      height: original.height,
    }
  );
}

/** Card-only prepared tones; articles and passthrough images retain their own path. */
export function blogCardCover(
  data: Pick<ImageManifest, 'root' | 'posts' | 'sources'>,
  filePath: string | undefined,
  original: { src: string; width: number; height: number }
) {
  const cover = resolveCover(data, filePath);
  if (!cover?.variants.length || !cover.variants.every((v) => v.cardSrc && v.cardHoverSrc))
    return { normal: blogCover(data, filePath, original), hover: undefined };
  const toned = (hover: boolean) =>
    responsiveImage({
      ...cover,
      variants: cover.variants.map((v) => ({ ...v, src: (hover ? v.cardHoverSrc : v.cardSrc)! })),
    })!;
  return { normal: toned(false), hover: toned(true) };
}
