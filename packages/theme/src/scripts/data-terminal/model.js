export const DL_DATA_ROOT = '/dldata';

// Pure DL Data operations. The UI and command line use this same state machine.
export const COMMANDS =
  'search <text> · open <AF-id> · random · download <AF-id> · help · clear · whoami';
export function validateDlDataRecords(records) {
  const ids = new Set();
  for (const record of records) {
    if (ids.has(record.recordId)) throw new Error(`Duplicate DL Data ID: ${record.recordId}`);
    ids.add(record.recordId);
  }
  for (const record of records) {
    for (const id of record.related) {
      if (id === record.recordId || !ids.has(id))
        throw new Error(`Invalid DL Data relation: ${record.recordId} -> ${id}`);
    }
  }
  return records;
}
export const inDirectory = (record, category) =>
  record.directories
    ? record.directories.includes(category)
    : record.category === category || record.topics?.includes(category);
export const primaryCategory = (record) =>
  record?.directories
    ? record.directories.includes(record.category)
      ? record.category
      : record.directories[0] || ''
    : record?.category || '';
export const categories = (records) =>
  [...new Set(records.flatMap((record) => record.directories || [record.category]))].sort();
// Withdrawn public works retain identities/URLs but leave ordinary discovery.
export const activeRecords = (records, currentId) =>
  records.filter(
    (record) => !record.directories || record.directories.length || record.recordId === currentId
  );
export function searchRecords(records, query) {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return records.filter((record) => {
    const text = [
      record.recordId,
      record.title,
      record.originalTitle || '',
      record.author,
      record.source,
      record.category,
      record.type,
      record.summary,
      record.note || '',
      record.published || '',
      record.edition || '',
      ...(record.knowledgeTerms || []),
      ...(record.continuity || []),
      ...record.tags,
      ...Object.values(record.translations || {}).flatMap((t) => [
        t.title || '',
        t.summary || '',
        t.note || '',
      ]),
    ]
      .join(' ')
      .toLocaleLowerCase();
    return terms.every((term) => text.includes(term));
  });
}
/**
 * @template T
 * @param {T[]} records
 * @returns {T[]}
 */
export function visibleRecords(records, state) {
  const available = activeRecords(records, state.currentId);
  let matches =
    state.mode === 'search'
      ? searchRecords(available, state.query)
      : available.filter(
          (r) =>
            !state.category ||
            (state.category === 'user-' && r.personal) ||
            inDirectory(r, state.category)
        );
  if (state.mode !== 'search' && !state.category && state.cwd === DL_DATA_ROOT)
    matches = matches.filter((record) => !record.personal);
  if (state.mode !== 'search' && state.category)
    matches.sort(
      (a, b) =>
        (a.directoryOrder?.[state.category] ?? Number.MAX_SAFE_INTEGER) -
        (b.directoryOrder?.[state.category] ?? Number.MAX_SAFE_INTEGER)
    );
  if (state.recordFilter)
    matches = matches.filter((record) => state.recordFilter.includes(record.recordId));
  return matches;
}
export function relatedRecords(records, current, limit = 4) {
  const explicit = current.related
    .map((id) => records.find((r) => r.recordId === id))
    .filter(Boolean);
  const others = records
    .filter((r) => r.recordId !== current.recordId && !explicit.includes(r))
    .map((record) => ({
      record,
      score: record.tags.filter((tag) => current.tags.includes(tag)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.record.recordId.localeCompare(b.record.recordId));
  return [...explicit, ...others.map(({ record }) => record)].slice(0, limit);
}
export function initialState(records, id) {
  const current = records.find((r) => r.recordId === id) || records[0];
  return {
    currentId: current?.recordId || '',
    mode: 'browse',
    category: primaryCategory(current),
    query: '',
  };
}
export function runCommand(records, state, input, random = Math.random) {
  const [verb = '', ...rest] = input.trim().split(/\s+/);
  const arg = rest.join(' ').replace(/^(["'])(.*)\1$/, '$2');
  const command = verb.toLowerCase();
  const result = (next, output, extra = {}) => ({ state: next, output, ...extra });
  const fail = (code) => result(state, code, { error: true });
  const find = () => records.find((r) => r.recordId === (arg || state.currentId).toUpperCase());
  if (input.length > 512) return fail('invalid');
  switch (command) {
    case '':
      return result(state, '');
    case 'clear':
      return result(state, '', { clear: true });
    case 'help':
      return result(state, COMMANDS);
    case 'whoami':
      return result(state, 'guest / public / local session');
    case 'browse':
      return result(
        { ...state, mode: 'browse', category: '', query: '', nodeId: '', recordFilter: undefined },
        DL_DATA_ROOT
      );
    case 'search': {
      if (!arg) return fail('usage');
      const next = { ...state, mode: 'search', query: arg, nodeId: '', recordFilter: undefined };
      return result(next, `${visibleRecords(records, next).length}`, { count: true });
    }
    case 'open': {
      if (!arg) return fail('usage');
      const current = find();
      if (!current) return fail('recordMissing');
      return result(
        {
          ...state,
          currentId: current.recordId,
          nodeId: '',
          recordFilter: undefined,
          category:
            state.mode === 'browse' && !inDirectory(current, state.category)
              ? primaryCategory(current)
              : state.category,
        },
        current.recordId
      );
    }
    case 'random': {
      const available = activeRecords(records);
      const pool = available.filter((r) => r.recordId !== state.currentId);
      const current =
        pool[Math.min(pool.length - 1, Math.max(0, Math.floor(random() * pool.length)))] ||
        available[0];
      if (!current) return fail('empty');
      return result(
        {
          ...state,
          currentId: current.recordId,
          nodeId: '',
          recordFilter: undefined,
          mode: 'browse',
          category: primaryCategory(current),
          query: '',
        },
        current.recordId
      );
    }
    case 'download': {
      const current = find();
      if (!current) return fail('recordMissing');
      if (!current.downloadUrl) return fail('noDownload');
      // UI offers an explicit link. Never trigger asynchronous popups or claim a download completed.
      return result(state, current.recordId, { download: current.downloadUrl });
    }
    default:
      return fail('unknown');
  }
}
