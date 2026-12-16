import { initialState, visibleRecords } from '../model.js';
import { recordsForNode } from '../atlas/knowledge.js';
import { directoryPath } from '../session.js';

const panes = new Map([
  ['directory', 'directory'],
  ['files', 'files'],
  ['atlas', 'graph'],
  ['terminal', 'terminal'],
  ['search', 'files'],
]);

export function parseRoute(url, base) {
  const pathId = url.pathname.slice(base.length).replace(/\/$/, '');
  const hash = url.hash.slice(1);
  const split = hash.indexOf('?');
  const [name, segment, extra] = (split < 0 ? hash : hash.slice(0, split)).split('/');
  const fallback = { pane: pathId ? 'files' : 'directory', currentId: pathId };
  if (!panes.has(name) || extra !== undefined) {
    return fallback;
  }
  const params = new URLSearchParams(split < 0 ? '' : hash.slice(split + 1));
  try {
    return {
      pane: panes.get(name),
      category: segment === undefined ? undefined : decodeURIComponent(segment),
      currentId: params.get('record') || pathId,
      query: params.get('q') || '',
      atlasView: params.get('view') || '',
      nodeId: params.get('node') || '',
      cwd: params.get('cwd'),
    };
  } catch {
    return fallback;
  }
}

export function resolveRoute(
  route,
  { records, topics, knowledge, initialId, defaultCategory, siteSearch }
) {
  const state = initialState(records, route.currentId || initialId);

  resolveDirectory(state, route, { records, topics, defaultCategory });
  state.atlasView = route.atlasView || '';
  state.nodeId = route.nodeId || '';
  if (state.nodeId) {
    state.recordFilter = recordsForNode(records, knowledge, state.nodeId);
  }
  if (route.query && siteSearch) {
    state.mode = 'search';
    state.query = route.query;
    state.searchResults = siteSearch.results(route.query) ?? [];
    state.currentId = route.currentId || '';
  }
  const matches = visibleRecords(records, state);
  if (!matches.some((r) => r.recordId === state.currentId)) {
    state.currentId = matches[0]?.recordId || '';
  }
  return state;
}

function resolveDirectory(state, route, { records, topics, defaultCategory }) {
  if (!route.currentId) {
    state.category = defaultCategory ?? topics[0]?.category ?? state.category;
  }
  const category = route.category;
  if (
    category !== undefined &&
    (category === '' ||
      category === 'user-' ||
      topics.some((t) => t.category === category) ||
      records.some((r) => r.category === category))
  ) {
    state.category = category;
  }

  if (route.cwd === '/') {
    state.category = '';
    state.cwd = '/';
    return;
  }
  if (route.cwd === '/home' && state.category === 'user-') {
    state.cwd = '/home';
    return;
  }
  state.cwd = directoryPath(state.category);
}
