// One versioned snapshot committed atomically. Public data never enters the editable store.
export function createPersonalStore(indexedDB) {
  let connection,
    revision = 0;
  async function database() {
    indexedDB ||= globalThis.indexedDB;
    if (!indexedDB) throw new Error('IndexedDB is unavailable. Public browsing remains available.');
    if (!connection)
      connection = new Promise((resolve, reject) => {
        const request = indexedDB.open('anglefeint-knowledge', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('workspace');
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => {
            db.close();
            connection = undefined;
          };
          resolve(db);
        };
        request.onerror = () => {
          connection = undefined;
          reject(new Error('Cannot open the local knowledge store.'));
        };
        request.onblocked = () => {
          connection = undefined;
          reject(new Error('Local storage upgrade is blocked by another tab.'));
        };
      });
    return connection;
  }
  async function transaction(mode, data) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('workspace', mode),
        store = tx.objectStore('workspace');
      const expected = revision;
      const request = store.get('personal');
      let result,
        nextRevision = revision,
        failure;
      request.onsuccess = () => {
        const saved = request.result;
        if (mode === 'readonly') {
          result = saved?.data;
          nextRevision = saved?.revision || 0;
        } else {
          if ((saved?.revision || 0) !== expected) {
            failure = new Error(
              'Personal data changed in another tab. Reload before editing or importing.'
            );
            tx.abort();
            return;
          }
          nextRevision = expected + 1;
          store.put({ revision: nextRevision, data }, 'personal');
        }
      };
      tx.oncomplete = () => {
        revision = nextRevision;
        resolve(result);
      };
      tx.onerror = tx.onabort = () =>
        reject(failure || new Error('Local storage write/read failed; no success was recorded.'));
    });
  }
  return {
    read: () => transaction('readonly'),
    write: (data) => transaction('readwrite', data),
    async close() {
      if (connection) (await connection).close();
      connection = undefined;
    },
  };
}
