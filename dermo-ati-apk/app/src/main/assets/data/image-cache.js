// IndexedDB image cache — download once, serve locally forever
(function() {
  const DB_NAME = 'dermo-ati-cache';
  const DB_VERSION = 1;
  const STORE = 'images';
  let db = null;

  function openDB() {
    if (db) return Promise.resolve(db);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = e => {
        const d = e.target.result;
        if (!d.objectStoreNames.contains(STORE)) {
          d.createObjectStore(STORE, { keyPath: 'url' });
        }
      };
      req.onsuccess = e => { db = e.target.result; resolve(db); };
      req.onerror = e => reject(e.target.error);
    });
  }

  function dbGet(url) {
    return openDB().then(d => new Promise((resolve, reject) => {
      const req = d.transaction(STORE, 'readonly').objectStore(STORE).get(url);
      req.onsuccess = e => resolve(e.target.result);
      req.onerror = e => reject(e.target.error);
    }));
  }

  function dbPut(url, blob) {
    return openDB().then(d => new Promise((resolve, reject) => {
      const req = d.transaction(STORE, 'readwrite').objectStore(STORE).put({ url, blob, ts: Date.now() });
      req.onsuccess = () => resolve();
      req.onerror = e => reject(e.target.error);
    }));
  }

  window.imageCache = {
    get: async function(url) {
      if (!url) return null;
      if (!url.startsWith('http') && !url.startsWith('blob:')) return url;
      try {
        const record = await dbGet(url);
        if (record && record.blob) {
          return URL.createObjectURL(record.blob);
        }
        const resp = await fetch(url, { mode: 'cors' });
        if (!resp.ok) return null;
        const blob = await resp.blob();
        await dbPut(url, blob).catch(() => {});
        return URL.createObjectURL(blob);
      } catch(e) {
        return null;
      }
    },
    preload: function(urls) {
      if (!Array.isArray(urls)) return;
      urls.forEach(url => { if (url) window.imageCache.get(url).catch(() => {}); });
    }
  };
})();
