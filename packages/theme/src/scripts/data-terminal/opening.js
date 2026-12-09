// Curator-owned opening policy; cross-origin iframe load events cannot prove success.
// Chrome's PDF viewer does not run inside our sandboxed source windows.
export const opensExternally = (record) =>
  record?.openMode === 'external' ||
  /\.pdf(?:[?#]|$)/i.test(record?.previewUrl || record?.sourceUrl || '');
export const sourceUrl = (record) => record.previewUrl || record.sourceUrl;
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
