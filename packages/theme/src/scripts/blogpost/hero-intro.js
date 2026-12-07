// One-shot rasterization and drawing only; the article adapter owns DOM and timing.
export const HERO_INTRO_DURATION = 4.3;
export function createHeroIntro(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const baseCanvas = document.createElement('canvas');
  const baseCtx = baseCanvas.getContext('2d');
  const pixelCanvas = document.createElement('canvas');
  const pixelCtx = pixelCanvas.getContext('2d');
  let edgeImage, edgeRect, baseSource;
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

  function drawBase(ctx, img, w, h) {
    var iw = img.naturalWidth;
    var ih = img.naturalHeight;
    var scale = Math.max(w / iw, h / ih);
    var dw = iw * scale;
    var dh = ih * scale;
    // Draw the whole responsive source; Canvas clips the centered overflow.
    // naturalWidth/Height may be density-corrected, so use only their ratio,
    // never their values as source-pixel crop coordinates.
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  return {
    prepare(img, rect, dpr, edge, force = false) {
      const changed = sizeCanvas(rect, Math.min(dpr || 1, 2));
      const source = img.currentSrc || img.src;
      if (!force && !changed && edgeImage === edge && baseSource === source) return;
      baseSource = source;
      baseCanvas.width = canvas.width;
      baseCanvas.height = canvas.height;
      drawBase(baseCtx, img, canvas.width, canvas.height);
      edgeImage = edge;
      const scale = Math.max(canvas.width / edge.naturalWidth, canvas.height / edge.naturalHeight);
      const width = edge.naturalWidth * scale,
        height = edge.naturalHeight * scale;
      edgeRect = [(canvas.width - width) / 2, (canvas.height - height) / 2, width, height];
    },
    render(elapsed) {
      if (elapsed >= HERO_INTRO_DURATION) return false;
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (elapsed < EDGE_PHASE && edgeImage) {
        var edgeFade = Math.min(1, elapsed / 0.5);
        ctx.fillStyle = 'rgba(8, 16, 28, 1)';
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = edgeFade;
        ctx.drawImage(edgeImage, ...edgeRect);
        ctx.globalAlpha = 1;

        var scanY = (elapsed / EDGE_PHASE) * h;
        ctx.fillStyle = 'rgba(120, 220, 255, 0.3)';
        ctx.fillRect(0, scanY - 1, w, 2);
        var scanGlow = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
        scanGlow.addColorStop(0, 'rgba(120, 220, 255, 0)');
        scanGlow.addColorStop(0.5, 'rgba(120, 220, 255, 0.15)');
        scanGlow.addColorStop(1, 'rgba(120, 220, 255, 0)');
        ctx.fillStyle = scanGlow;
        ctx.fillRect(0, scanY - 30, w, 60);
      } else {
        var revealT = (elapsed - EDGE_PHASE) / REVEAL_PHASE;
        var maxBlock = 32;
        var blockSize = Math.max(1, Math.round(maxBlock * (1 - revealT * revealT)));

        if (blockSize > 1) {
          var smallW = Math.max(1, Math.ceil(w / blockSize));
          var smallH = Math.max(1, Math.ceil(h / blockSize));
          if (pixelCanvas.width !== smallW || pixelCanvas.height !== smallH) {
            pixelCanvas.width = smallW;
            pixelCanvas.height = smallH;
          }
          pixelCtx.clearRect(0, 0, smallW, smallH);
          pixelCtx.drawImage(baseCanvas, 0, 0, smallW, smallH);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(pixelCanvas, 0, 0, smallW, smallH, 0, 0, w, h);
          ctx.imageSmoothingEnabled = true;
        } else {
          ctx.drawImage(baseCanvas, 0, 0);
        }

        var tintAlpha = 0.18 * (1 - revealT);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(100, 200, 255, ' + tintAlpha + ')';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
      return true;
    },
    dispose() {
      for (const buffer of [canvas, baseCanvas, pixelCanvas]) {
        buffer.width = 0;
        buffer.height = 0;
      }
      edgeImage = edgeRect = baseSource = undefined;
    },
  };
}
