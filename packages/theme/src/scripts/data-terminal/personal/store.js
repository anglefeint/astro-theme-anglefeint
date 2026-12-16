// One versioned snapshot committed atomically. Public data never enters the editable store.
export function createPersonalStore(indexedDB) {
  const database = createConnection(indexedDB);
  let revision = 0;
  return {
    read: () => transaction('readonly'),
    write: (data) => transaction('readwrite', data),
    close: database.close,
  };

  async function transaction(mode, data) {
    const db = await database.open();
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
      function rejectTransaction() {
        reject(failure || new Error('Local storage write/read failed; no success was recorded.'));
      }
      tx.onabort = rejectTransaction;
      tx.onerror = rejectTransaction;
    });
  }
}

function createConnection(indexedDB) {
  let connection;
  return { open, close };

  function open() {
    if (connection) {
      return connection;
    }
    indexedDB ||= globalThis.indexedDB;
    if (!indexedDB) {
      throw new Error('IndexedDB is unavailable. Public browsing remains available.');
    }
    // open() can throw synchronously. Cache only requests that actually started.
    const request = indexedDB.open('anglefeint-knowledge', 1);
    const pending = new Promise((resolve, reject) => {
      request.onupgradeneeded = () => request.result.createObjectStore('workspace');
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          release();
          db.close();
        };
        resolve(db);
      };
      request.onerror = () => {
        release();
        reject(new Error('Cannot open the local knowledge store.'));
      };
      request.onblocked = () => {
        // IndexedDB can still finish a blocked request after the caller has retried.
        request.onsuccess = () => request.result.close();
        release();
        reject(new Error('Local storage upgrade is blocked by another tab.'));
      };
    });
    connection = pending;
    return pending;

    function release() {
      if (connection === pending) {
        connection = undefined;
      }
    }
  }

  async function close() {
    const current = connection;
    connection = undefined;
    if (current) {
      (await current).close();
    }
  }
}
