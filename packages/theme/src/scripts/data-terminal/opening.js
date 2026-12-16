// Curator-owned opening policy; cross-origin iframe load events cannot prove success.
// Explicit public readers are separate from arbitrary imported URLs.
export function usesLocalReader(record) {
  return (
    !record?.personal &&
    record?.openMode === 'iframe' &&
    ['pdf', 'scan', 'text'].includes(record?.reader)
  );
}
export function usesPdfViewer(record) {
  return (
    !usesLocalReader(record) &&
    !record?.personal &&
    record?.previewFormat === 'pdf' &&
    record?.openMode === 'iframe'
  );
}
export function opensExternally(record) {
  return (
    record?.openMode === 'external' ||
    (!usesLocalReader(record) &&
      !usesPdfViewer(record) &&
      /\.pdf(?:[?#]|$)/i.test(record?.previewUrl || record?.sourceUrl || ''))
  );
}
export function sourceUrl(record) {
  return record.previewUrl || record.sourceUrl;
}
export function launchSource(
  record,
  { embed, external = (url) => window.open(url, '_blank', 'noopener,noreferrer') }
) {
  if (opensExternally(record)) {
    // Called synchronously from the click/key command, before async directory work.
    external(sourceUrl(record));
    return 'external';
  }
  embed(record);
  return 'iframe';
}
