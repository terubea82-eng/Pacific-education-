"use strict";

/*
 * Synthetic-only IndexedDB adapter. The database name is deliberately fixed
 * to an isolated test namespace and is never imported by PacEdu runtime code.
 * Each state CAS and its associated media Blob writes share one IDB transaction.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacEduSyntheticIndexedDB = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const DB_NAME = "pacedu-synthetic-persistence-isolated-v1";
  const DB_VERSION = 1;

  function openDatabase(indexedDBImpl) {
    const idb = indexedDBImpl || (typeof indexedDB !== "undefined" ? indexedDB : null);
    if (!idb) return Promise.reject(new Error("INDEXEDDB_UNAVAILABLE"));
    return new Promise((resolve, reject) => {
      const request = idb.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("state")) db.createObjectStore("state");
        if (!db.objectStoreNames.contains("quarantine")) db.createObjectStore("quarantine", { autoIncrement: true });
        if (!db.objectStoreNames.contains("media")) db.createObjectStore("media");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("IDB_OPEN_FAILED"));
      request.onblocked = () => reject(new Error("IDB_OPEN_BLOCKED"));
    });
  }

  function digest(blob) {
    return blob.arrayBuffer().then(bytes => crypto.subtle.digest("SHA-256", bytes)).then(hash =>
      Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join(""));
  }

  function createAdapter(options = {}) {
    let dbPromise;
    const idb = options.indexedDB;
    function db() { if (!dbPromise) dbPromise = openDatabase(idb); return dbPromise; }

    async function read() {
      const database = await db();
      return new Promise((resolve, reject) => {
        const tx = database.transaction(["state"], "readonly");
        const request = tx.objectStore("state").get("primary");
        let raw = null;
        request.onsuccess = () => { raw = request.result === undefined ? null : request.result; };
        tx.oncomplete = () => resolve({ raw, quarantine: [] });
        tx.onerror = () => reject(tx.error || new Error("IDB_READ_FAILED"));
        tx.onabort = () => reject(tx.error || new Error("IDB_READ_ABORTED"));
      });
    }

    async function quarantine(raw, reason) {
      const database = await db();
      return new Promise((resolve, reject) => {
        const tx = database.transaction(["quarantine"], "readwrite");
        tx.objectStore("quarantine").add({ raw, reason, preserved: true });
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error || new Error("IDB_QUARANTINE_FAILED"));
        tx.onabort = () => reject(tx.error || new Error("IDB_QUARANTINE_ABORTED"));
      });
    }

    async function compareAndSwap(expectedRaw, nextRaw, mediaItems = []) {
      const prepared = [];
      for (const item of mediaItems) {
        if (!item || typeof item.id !== "string" || !item.id || !(item.blob instanceof Blob)) {
          throw new TypeError("INVALID_SYNTHETIC_MEDIA_ITEM");
        }
        prepared.push({ id: item.id, blob: item.blob, type: item.blob.type || "", size: item.blob.size, sha256: await digest(item.blob) });
      }
      const database = await db();
      return new Promise((resolve, reject) => {
        const tx = database.transaction(["state", "media"], "readwrite");
        const state = tx.objectStore("state");
        const request = state.get("primary");
        let matched = false;
        request.onsuccess = () => {
          const current = request.result === undefined ? null : request.result;
          if (current !== expectedRaw) return;
          matched = true;
          state.put(nextRaw, "primary");
          const media = tx.objectStore("media");
          for (const item of prepared) media.put(item, item.id);
        };
        tx.oncomplete = () => resolve(matched);
        tx.onerror = () => reject(tx.error || new Error("IDB_CAS_FAILED"));
        tx.onabort = () => reject(tx.error || new Error("IDB_CAS_ABORTED"));
      });
    }

    async function readMedia(id) {
      const database = await db();
      const item = await new Promise((resolve, reject) => {
        const tx = database.transaction(["media"], "readonly");
        const request = tx.objectStore("media").get(id);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error || new Error("IDB_MEDIA_READ_FAILED"));
      });
      if (!item) return { ok: false, reason: "MEDIA_NOT_FOUND" };
      const actual = await digest(item.blob);
      return { ok: actual === item.sha256, id: item.id, blob: item.blob, size: item.size, type: item.type, sha256: item.sha256, actualSha256: actual };
    }

    async function listQuarantine() {
      const database = await db();
      return new Promise((resolve, reject) => {
        const tx = database.transaction(["quarantine"], "readonly");
        const request = tx.objectStore("quarantine").getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error || new Error("IDB_QUARANTINE_READ_FAILED"));
      });
    }

    async function close() {
      if (!dbPromise) return;
      const database = await dbPromise;
      database.close();
      dbPromise = null;
    }

    async function destroyIsolatedDatabase() {
      await close();
      const idbImpl = idb || indexedDB;
      await new Promise((resolve, reject) => {
        const request = idbImpl.deleteDatabase(DB_NAME);
        request.onsuccess = resolve;
        request.onerror = () => reject(request.error || new Error("IDB_DELETE_FAILED"));
        request.onblocked = () => reject(new Error("IDB_DELETE_BLOCKED"));
      });
    }

    return Object.freeze({ read, quarantine, compareAndSwap, readMedia, listQuarantine, close, destroyIsolatedDatabase });
  }

  return Object.freeze({ DB_NAME, createAdapter });
});
