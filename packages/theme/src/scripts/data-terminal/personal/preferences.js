const KEY = 'anglefeint.dl-data.ui';
export function readPreferences() {
  try {
    const target = globalThis.localStorage;
    const value = JSON.parse(target.getItem(KEY) || '{}');
    return {
      expanded: value.expanded === true,
    };
  } catch {
    return { expanded: false };
  }
}
export function writePreferences(value) {
  try {
    const target = globalThis.localStorage;
    target.setItem(KEY, JSON.stringify({ expanded: value.expanded }));
  } catch {
    /* UI persistence is optional; personal data uses IndexedDB separately. */
  }
}
