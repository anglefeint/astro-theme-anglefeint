// Personal navigation lives in the fragment: it is not sent in HTTP requests.
export function navigationParams(url) {
  const fragment = new URLSearchParams(url.hash.slice(1));
  return fragment.has('personal') ||
    fragment.has('local') ||
    fragment.has('node') ||
    fragment.has('record') ||
    fragment.get('dir')?.startsWith('user-')
    ? fragment
    : url.searchParams;
}
export function navigationUrl(state, records, base, href) {
  const url = new URL(href),
    current = records.find((record) => record.recordId === state.currentId);
  const privateContext =
    current?.personal ||
    state.category?.startsWith('user-') ||
    state.nodeId?.startsWith('U-') ||
    (state.mode === 'search' && records.some((record) => record.personal));
  url.pathname = current && !privateContext ? `${base}${current.recordId}/` : base;
  url.search = '';
  url.hash = '';
  const params = new URLSearchParams();
  if (state.mode === 'search') params.set('q', state.query);
  else params.set('dir', state.category || '');
  if (state.cwd === '/') params.set('cwd', '/');
  if (state.atlasView) params.set('view', state.atlasView);
  if (state.nodeId) params.set('node', state.nodeId);
  if (privateContext) {
    params.set('personal', '1');
    if (current) params.set(current.personal ? 'local' : 'record', current.recordId);
    url.hash = params.toString();
  } else url.search = params.toString();
  return url;
}
