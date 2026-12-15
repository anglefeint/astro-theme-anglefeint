// Public document links keep their own paths. Interactive state, including
// private identifiers and search terms, never enters the request URL.
export function navigationUrl(state, pane, base, href) {
  const url = new URL(base, href);
  const name =
    pane === 'graph' ? 'atlas' : pane === 'files' && state.mode === 'search' ? 'search' : pane;
  const params = new URLSearchParams();
  if (state.mode === 'search') params.set('q', state.query);
  if (state.currentId) params.set('record', state.currentId);
  if (state.mode !== 'search' && (state.cwd === '/' || state.cwd === '/home'))
    params.set('cwd', state.cwd);
  if (state.atlasView) params.set('view', state.atlasView);
  if (state.nodeId) params.set('node', state.nodeId);
  const folder =
    state.mode === 'search' || state.category === undefined
      ? ''
      : '/' + encodeURIComponent(state.category);
  url.hash = name + folder + (params.size ? '?' + params : '');
  return url;
}
