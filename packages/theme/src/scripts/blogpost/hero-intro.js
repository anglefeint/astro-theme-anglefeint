// One-shot rasterization and drawing only; the article adapter owns DOM and timing.
export const HERO_INTRO_DURATION = 4.3;
export function createHeroIntro(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const baseCanvas = document.createElement('canvas');
  const baseCtx = baseCanvas.getContext('2d');
  const pixelCanvas = document.createElement('canvas');
  const pixelCtx = pixelCanvas.getContext('2d');
  const edgeCanvas = document.createElement('canvas');
  const edgeCtx = edgeCanvas.getContext('2d');
  const edgeWorkCanvas = document.createElement('canvas');
  const edgeWorkCtx = edgeWorkCanvas.getContext('2d');
  if (!baseCtx || !pixelCtx || !edgeCtx || !edgeWorkCtx) return;
  let edgeReady = false;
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

  function buildEdge(img) {
    var w = canvas.width;
    var h = canvas.height;
    edgeCanvas.width = w;
    edgeCanvas.height = h;
    baseCanvas.width = w;
    baseCanvas.height = h;
    drawBase(baseCtx, img, w, h);
    var workW = Math.max(2, Math.round(w * 0.5));
    var workH = Math.max(2, Math.round(h * 0.5));
    edgeWorkCanvas.width = workW;
    edgeWorkCanvas.height = workH;
    drawBase(edgeWorkCtx, img, workW, workH);

    var srcImage = edgeWorkCtx.getImageData(0, 0, workW, workH);
    var d = srcImage.data;
    var out = edgeWorkCtx.createImageData(workW, workH);
    var od = out.data;
    var rowStride = workW * 4;

    for (var y = 1; y < workH - 1; y++) {
      var row = y * rowStride;
      var rowAbove = row - rowStride;
      var rowBelow = row + rowStride;
      for (var x = 1; x < workW - 1; x++) {
        var i = row + x * 4;
        var iLeft = i - 4;
        var iRight = i + 4;
        var iAbove = rowAbove + x * 4;
        var iAboveLeft = iAbove - 4;
        var iAboveRight = iAbove + 4;
        var iBelow = rowBelow + x * 4;
        var iBelowLeft = iBelow - 4;
        var iBelowRight = iBelow + 4;

        var lumAboveLeft =
          d[iAboveLeft] * 0.299 + d[iAboveLeft + 1] * 0.587 + d[iAboveLeft + 2] * 0.114;
        var lumAbove = d[iAbove] * 0.299 + d[iAbove + 1] * 0.587 + d[iAbove + 2] * 0.114;
        var lumAboveRight =
          d[iAboveRight] * 0.299 + d[iAboveRight + 1] * 0.587 + d[iAboveRight + 2] * 0.114;
        var lumLeft = d[iLeft] * 0.299 + d[iLeft + 1] * 0.587 + d[iLeft + 2] * 0.114;
        var lumRight = d[iRight] * 0.299 + d[iRight + 1] * 0.587 + d[iRight + 2] * 0.114;
        var lumBelowLeft =
          d[iBelowLeft] * 0.299 + d[iBelowLeft + 1] * 0.587 + d[iBelowLeft + 2] * 0.114;
        var lumBelow = d[iBelow] * 0.299 + d[iBelow + 1] * 0.587 + d[iBelow + 2] * 0.114;
        var lumBelowRight =
          d[iBelowRight] * 0.299 + d[iBelowRight + 1] * 0.587 + d[iBelowRight + 2] * 0.114;

        var gx =
          -lumAboveLeft - 2 * lumLeft - lumBelowLeft + lumAboveRight + 2 * lumRight + lumBelowRight;
        var gy =
          -lumAboveLeft -
          2 * lumAbove -
          lumAboveRight +
          lumBelowLeft +
          2 * lumBelow +
          lumBelowRight;
        var mag = Math.min(255, Math.sqrt(gx * gx + gy * gy));

        od[i] = Math.min(255, mag * 0.4);
        od[i + 1] = Math.min(255, mag * 0.85);
        od[i + 2] = Math.min(255, mag * 1.0);
        od[i + 3] = mag > 20 ? Math.min(255, mag * 1.5) : 0;
      }
    }

    edgeWorkCtx.putImageData(out, 0, 0);
    edgeCtx.clearRect(0, 0, w, h);
    edgeCtx.imageSmoothingEnabled = true;
    edgeCtx.drawImage(edgeWorkCanvas, 0, 0, workW, workH, 0, 0, w, h);
    edgeReady = true;
  }

  return {
    prepare(img, rect, dpr, force = false) {
      const changed = sizeCanvas(rect, Math.min(dpr || 1, 2));
      if (changed || force || !edgeReady) buildEdge(img);
    },
    render(elapsed) {
      if (elapsed >= HERO_INTRO_DURATION) return false;
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (elapsed < EDGE_PHASE && edgeReady) {
        var edgeFade = Math.min(1, elapsed / 0.5);
        ctx.fillStyle = 'rgba(8, 16, 28, 1)';
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = edgeFade;
        ctx.drawImage(edgeCanvas, 0, 0);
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
      for (const buffer of [canvas, baseCanvas, pixelCanvas, edgeCanvas, edgeWorkCanvas]) {
        buffer.width = 0;
        buffer.height = 0;
      }
      edgeReady = false;
    },
  };
}
