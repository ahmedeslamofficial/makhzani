/* مخزني — طبقة التخزين (IndexedDB)
   كل البيانات على الجهاز نفسه. مفيش سيرفر ومفيش نت. */
(function () {
  'use strict';

  var NAME = 'makhzani';
  var VER = 1;

  var STORES = {
    products:  { key: 'id', idx: [] },
    variants:  { key: 'id', idx: ['productId'] },
    movements: { key: 'id', idx: ['productId', 'date'] },
    workshops: { key: 'id', idx: [] },
    batches:   { key: 'id', idx: ['workshopId', 'productId'] },
    meta:      { key: 'k', idx: [] }
  };

  var dbp = null;

  function req(r) {
    return new Promise(function (res, rej) {
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open(NAME, VER);
      r.onupgradeneeded = function (e) {
        var db = e.target.result;
        Object.keys(STORES).forEach(function (name) {
          if (db.objectStoreNames.contains(name)) return;
          var cfg = STORES[name];
          var os = db.createObjectStore(name, { keyPath: cfg.key });
          cfg.idx.forEach(function (field) {
            os.createIndex(field, field, { unique: false });
          });
        });
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }

  function withStore(name, mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(name, mode);
        var os = tx.objectStore(name);
        var out;
        try { out = fn(os); } catch (err) { rej(err); return; }
        tx.oncomplete = function () { res(out); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error || new Error('aborted')); };
      });
    });
  }

  var DB = {
    open: open,

    getAll: function (name) {
      return withStore(name, 'readonly', function (os) {
        var holder = {};
        req(os.getAll()).then(function (v) { holder.__result = v; });
        return holder;
      }).then(function (h) { return h.__result || []; });
    },

    get: function (name, key) {
      return withStore(name, 'readonly', function (os) {
        var holder = {};
        req(os.get(key)).then(function (v) { holder.__result = v; });
        return holder;
      }).then(function (h) { return h.__result; });
    },

    put: function (name, obj) {
      return withStore(name, 'readwrite', function (os) { os.put(obj); return true; });
    },

    putMany: function (name, arr) {
      if (!arr || !arr.length) return Promise.resolve(true);
      return withStore(name, 'readwrite', function (os) {
        arr.forEach(function (o) { os.put(o); });
        return true;
      });
    },

    del: function (name, key) {
      return withStore(name, 'readwrite', function (os) { os.delete(key); return true; });
    },

    delMany: function (name, keys) {
      if (!keys || !keys.length) return Promise.resolve(true);
      return withStore(name, 'readwrite', function (os) {
        keys.forEach(function (k) { os.delete(k); });
        return true;
      });
    },

    clear: function (name) {
      return withStore(name, 'readwrite', function (os) { os.clear(); return true; });
    },

    clearAll: function () {
      return Promise.all(Object.keys(STORES).map(function (n) { return DB.clear(n); }));
    },

    /* مساحة التخزين المستخدمة (لو المتصفح بيدعمها) */
    usage: function () {
      if (!navigator.storage || !navigator.storage.estimate) return Promise.resolve(null);
      return navigator.storage.estimate().then(function (e) {
        return { used: e.usage || 0, quota: e.quota || 0 };
      }).catch(function () { return null; });
    }
  };

  window.DB = DB;
})();
