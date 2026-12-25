import source from './train.png?url';
import {
  harborWidth,
  harborHeight,
  departureInterval,
  mullionLeft,
  mullionRight,
  trackEnd,
  trackY,
  trainPosition,
} from './track';

// Chassis heights at the left and right edges of Harbor-Train-Rain.png.
const nearBase = 36;
const farBase = 92;

export function createTrain(
  playback: { trainSeconds: number },
  boarding?: HTMLAnchorElement | null
) {
  let photo: HTMLImageElement | undefined;

  return function paintTrain(
    ctx: CanvasRenderingContext2D,
    elapsedSeconds: number,
    width: number,
    height: number
  ) {
    const scale = Math.max(width / harborWidth, height / harborHeight);
    const left = harborWidth - width / scale;
    if (left >= trackEnd) {
      if (boarding) boarding.hidden = true;
      return;
    }
    if (!photo) {
      photo = new Image();
      photo.decoding = 'async';
      photo.src = source;
    }
    if (!photo.complete || !photo.naturalWidth) {
      return;
    }

    playback.trainSeconds = (playback.trainSeconds + elapsedSeconds) % departureInterval;
    const position = trainPosition(left, playback.trainSeconds);
    if (boarding) {
      const start = Math.max(mullionRight, left, position.near),
        end = Math.min(trackEnd, position.far);
      boarding.hidden = (end - start) * scale < 48;
      if (!boarding.hidden) {
        Object.assign(boarding.style, {
          left: (start - left) * scale + 'px',
          top: (height - harborHeight * scale) * 0.8 + trackY(start) * scale - 32 + 'px',
          width: (end - start) * scale + 'px',
          height: (trackY(end) - trackY(start)) * scale + 38 + 'px',
        });
      }
    }
    drawTrain(ctx, photo, width, height, scale, left, position);
  };
}

function drawTrain(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement,
  width: number,
  height: number,
  scale: number,
  left: number,
  { near, far, span }: ReturnType<typeof trainPosition>
) {
  if (far <= left || near >= trackEnd) {
    return;
  }

  const y = trackY(near);
  const visibleSpan = Math.min(span, trackEnd - near);
  const farY = trackY(near + visibleSpan);
  // Balance the gap at the ends against the overlap at the center of a rigid sprite.
  const lift = ((y + farY) / 2 - trackY(near + visibleSpan / 2)) / 2;
  const size = span / photo.naturalWidth;
  // Apply only the slope missing from the painted chassis, keeping windows upright.
  const slope = ((farY - y) / visibleSpan - (farBase - nearBase) / photo.naturalWidth) * size;
  ctx.save();
  ctx.translate(width - harborWidth * scale, (height - harborHeight * scale) * 0.8);
  ctx.scale(scale, scale);
  // Only the fixed foreground post occludes the train as it passes.
  if (left < mullionRight && near < mullionRight && far > mullionLeft) {
    ctx.beginPath();
    ctx.rect(0, 0, mullionLeft, harborHeight);
    ctx.rect(mullionRight, 0, trackEnd - mullionRight, harborHeight);
    ctx.clip();
  }
  // Only the portion still on the visible track is drawn. Keep its original scale.
  const remaining = trackEnd - near;
  const visibleWidth = visibleSpan / size;
  ctx.globalAlpha = Math.min(1, remaining / 8);
  ctx.transform(size, slope, 0, size, near, y - lift);
  ctx.drawImage(
    photo,
    0,
    0,
    visibleWidth,
    photo.naturalHeight,
    0,
    -nearBase,
    visibleWidth,
    photo.naturalHeight
  );
  ctx.restore();
}
