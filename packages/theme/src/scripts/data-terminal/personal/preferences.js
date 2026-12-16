const KEY = 'anglefeint.dl-data.ui';
export function readPreferences(storage) {
  try {
    const target = storage || globalThis.localStorage;
    const value = JSON.parse(target?.getItem(KEY) || '{}');
    return {
      expanded: value.expanded === true,
      view:
        typeof value.view === 'string' && /^[a-z0-9-]{1,80}$/.test(value.view) ? value.view : '',
    };
  } catch {
    return { expanded: false, view: '' };
  }
}
export function writePreferences(value, storage) {
  try {
    const target = storage || globalThis.localStorage;
    target?.setItem(
      KEY,
      JSON.stringify({ expanded: Boolean(value.expanded), view: value.view || '' })
    );
  } catch {
    /* UI persistence is optional; personal data uses IndexedDB separately. */
  }
}
