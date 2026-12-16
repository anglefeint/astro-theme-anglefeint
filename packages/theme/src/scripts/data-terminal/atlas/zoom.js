// Scale the actual map and its scroll bounds together; retain the visible centre.
export function mountAtlasZoom(viewport, { controls, labels, signal }) {
  const canvas = viewport.querySelector('.dt-atlas-network');
  const space = viewport.querySelector('.dt-atlas-zoom-space');
  if (!canvas || !space) {
    return;
  }
  const width = Number(canvas.dataset.mapWidth) || 960,
    height = Number(canvas.dataset.mapHeight);
  let scale = 1;
  function button(text, title, callback) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = text;
    control.title = title;
    control.setAttribute('aria-label', title);
    control.addEventListener('click', callback, { signal });
    controls.append(control);
    return control;
  }
  function change(next, origin = false) {
    const x = ((viewport.scrollLeft || 0) + viewport.clientWidth / 2) / scale;
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / scale;
    scale = Math.min(2, Math.max(0.05, next));
    canvas.style.transform = `scale(${scale})`;
    space.style.width = `${width * scale}px`;
    space.style.height = `${height * scale}px`;
    viewport.scrollLeft = origin ? 0 : Math.max(0, x * scale - viewport.clientWidth / 2);
    viewport.scrollTop = origin ? 0 : Math.max(0, y * scale - viewport.clientHeight / 2);
    reset.textContent = `${Math.round(scale * 100)}%`;
    minus.disabled = scale <= 0.05;
    plus.disabled = scale >= 2;
  }
  const minus = button('−', labels.zoomOut, () => change(scale / 1.25));
  const reset = button('100%', labels.zoomReset, () => change(1));
  const plus = button('+', labels.zoomIn, () => change(scale * 1.25));
  button(labels.zoomFit, labels.zoomFit, () =>
    change(Math.min(viewport.clientWidth / width, viewport.clientHeight / height), true)
  );
  change(
    canvas.dataset.fitWidth === 'true' && viewport.clientWidth
      ? Math.min(1, viewport.clientWidth / width)
      : 1,
    true
  );
}
