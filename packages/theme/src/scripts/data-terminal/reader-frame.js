let serial = 0;
// about:blank can fire load before srcdoc. Initialize only our marked document.
export function mountReaderFrame(frame, { signal, onDocument }) {
  if (signal.aborted) {
    return;
  }
  const token = String(++serial);
  let initialized = false;
  frame.addEventListener(
    'load',
    () => {
      if (signal.aborted || initialized) {
        return;
      }
      const doc = frame.contentDocument;
      if (doc?.documentElement.getAttribute('data-dl-reader') !== token) {
        return;
      }
      initialized = true;
      void onDocument(doc);
    },
    { signal }
  );
  frame.srcdoc = `<!doctype html><html data-dl-reader="${token}"><head><meta charset="utf-8"></head><body></body></html>`;
}
