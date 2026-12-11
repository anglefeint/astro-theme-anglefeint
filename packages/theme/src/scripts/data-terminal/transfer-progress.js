// Report byte transfer only. Rendering and unknown-length requests have no ETA.
export function transferProgress(loaded, total) {
  const received = Number.isFinite(loaded) && loaded > 0 ? loaded : 0;
  const size = Number.isFinite(total) && total > 0 ? total : undefined;
  return {
    loaded: received,
    total: size,
    percent: size ? Math.min(100, Math.floor((received / size) * 100)) : undefined,
  };
}
export function byteSize(bytes) {
  return bytes >= 1048576
    ? `${(bytes / 1048576).toFixed(1)} MiB`
    : `${Math.round(bytes / 1024)} KiB`;
}
