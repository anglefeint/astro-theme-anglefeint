// One-shot rasterization and drawing only; the article adapter owns DOM and timing.
export const HERO_INTRO_DURATION = 4.3;
export function createHeroIntro(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const baseCanvas = document.createElement('canvas');
  const baseCtx = baseCanvas.getContext('2d');
  const pixelCanvas = document.createElement('canvas');
  const pixelCtx = pixelCanvas.getContext('2d');
  if (!baseCtx || !pixelCtx) return;
  let edgeImage, edgeRect, baseRect, baseSource;
  let sampledWidth = 0,
    sampledHeight = 0;
  const EDGE_PHASE = 1.8;
  const REVEAL_PHASE = 2.5;
  function sizeCanvas(rect, dpr) {
    var width = Math.max(2, Math.round(rect.width * dpr));
    var height = Math.max(2, Math.round(rect.height * dpr));
    var changed = canvas.width !== width || canvas.height !== height;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    if (canvas.style.width !== rect.width + 'px') canvas.style.width = rect.width + 'px';
    if (canvas.style.height !== rect.height + 'px') canvas.style.height = rect.height + 'px';
    return changed;
  }

  // Match CSS object-fit: fill: use the complete source at the monitor's width/height.
  // The user intentionally accepts aspect-ratio distortion instead of cropping.

  return {
    prepare(img, rect, dpr, edge, force = false) {
      const changed = sizeCanvas(rect, Math.min(dpr || 1, 2));
      const source = img.currentSrc || img.src;
      if (!force && !changed && edgeImage === edge && baseSource === source) return;
      baseSource = source;
      baseCanvas.width = canvas.width;
      baseCanvas.height = canvas.height;
      baseRect = [0, 0, canvas.width, canvas.height];
      baseCtx.drawImage(img, ...baseRect);
      sampledWidth = sampledHeight = 0;
      edgeImage = edge;
      if (!edge) {
        edgeRect = undefined;
        return;
      }
      edgeRect = baseRect;
    },
    render(elapsed) {
      const edgeDuration = edgeImage ? EDGE_PHASE : 0;
      if (elapsed >= edgeDuration + REVEAL_PHASE) return false;
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (elapsed < EDGE_PHASE && edgeImage) {
        var edgeFade = Math.min(1, elapsed / 0.5);
        ctx.fillStyle = 'rgba(8, 16, 28, 1)';
        ctx.fillRect(...baseRect);
        ctx.globalAlpha = edgeFade;
        ctx.drawImage(edgeImage, ...edgeRect);
        ctx.globalAlpha = 1;

        var scanY = baseRect[1] + (elapsed / EDGE_PHASE) * baseRect[3];
        ctx.fillStyle = 'rgba(120, 220, 255, 0.3)';
        ctx.fillRect(baseRect[0], scanY - 1, baseRect[2], 2);
        var scanGlow = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
        scanGlow.addColorStop(0, 'rgba(120, 220, 255, 0)');
        scanGlow.addColorStop(0.5, 'rgba(120, 220, 255, 0.15)');
        scanGlow.addColorStop(1, 'rgba(120, 220, 255, 0)');
        ctx.fillStyle = scanGlow;
        ctx.fillRect(
          baseRect[0],
          Math.max(baseRect[1], scanY - 30),
          baseRect[2],
          Math.min(baseRect[1] + baseRect[3], scanY + 30) - Math.max(baseRect[1], scanY - 30)
        );
      } else {
        var revealT = (elapsed - edgeDuration) / REVEAL_PHASE;
        var maxBlock = 32;
        var blockSize = Math.max(1, Math.round(maxBlock * (1 - revealT * revealT)));

        if (blockSize > 1) {
          var smallW = Math.max(1, Math.ceil(w / blockSize));
          var smallH = Math.max(1, Math.ceil(h / blockSize));
          if (pixelCanvas.width !== smallW || pixelCanvas.height !== smallH) {
            pixelCanvas.width = smallW;
            pixelCanvas.height = smallH;
          }
          if (sampledWidth !== smallW || sampledHeight !== smallH) {
            pixelCtx.clearRect(0, 0, smallW, smallH);
            pixelCtx.drawImage(baseCanvas, 0, 0, smallW, smallH);
            sampledWidth = smallW;
            sampledHeight = smallH;
          }
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(pixelCanvas, 0, 0, smallW, smallH, 0, 0, w, h);
          ctx.imageSmoothingEnabled = true;
        } else {
          ctx.drawImage(baseCanvas, 0, 0);
        }

        var tintAlpha = 0.18 * (1 - revealT);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(100, 200, 255, ' + tintAlpha + ')';
        ctx.fillRect(...baseRect);
        ctx.globalCompositeOperation = 'source-over';
      }
      return true;
    },
    dispose() {
      for (const buffer of [canvas, baseCanvas, pixelCanvas]) {
        buffer.width = 0;
        buffer.height = 0;
      }
      edgeImage = edgeRect = baseRect = baseSource = undefined;
      sampledWidth = sampledHeight = 0;
    },
  };
}
