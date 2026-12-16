// Cross-origin frames expose lifecycle events, not download bytes or document success.
// Settle once so a blocked/stalled source cannot leave its waiting overlay running forever.
export function watchSourceFrame({
  frame,
  signal,
  onReady,
  onFailure,
  timeout = 25000,
  schedule = window.setTimeout.bind(window),
  unschedule = window.clearTimeout.bind(window),
}) {
  if (signal.aborted) {
    return;
  }
  let settled = false;
  function finish(callback) {
    if (settled || signal.aborted) {
      return;
    }
    settled = true;
    unschedule(timer);
    callback();
  }
  const timer = schedule(() => finish(onFailure), timeout);
  frame.addEventListener(
    'load',
    () => {
      try {
        if (frame.contentDocument?.URL === 'about:blank') {
          return;
        }
      } catch {
        // An inaccessible cross-origin document is expected, not an error signal.
      }
      finish(onReady);
    },
    { signal }
  );
  frame.addEventListener('error', () => finish(onFailure), { signal });
  signal.addEventListener('abort', () => unschedule(timer), { once: true });
}
