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
  const DEFAULT_DB_NAME = "pacedu-synthetic-persistence-isolated-v1";
  const DB_PREFIX = "pacedu-synthetic-persistence-";
  const DB_VERSION = 1;

  function openDatabase(indexedDBImpl, databaseName) {
    const idb = indexedDBImpl || (typeof indexedDB !== "undefined" ? indexedDB : null);
    if (!idb) return Promise.reject(new Error("INDEXEDDB_UNAVAILABLE"));
    return new Promise((resolve, reject) => {
      const request = idb.open(databaseName || DEFAULT_DB_NAME, DB_VERSION);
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
    const dbName = typeof options.databaseName === "string" && options.databaseName.startsWith(DB_PREFIX)
      ? options.databaseName : DEFAULT_DB_NAME;
    function db() { if (!dbPromise) dbPromise = openDatabase(idb, dbName); return dbPromise; }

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


    async function exportBackup() {
      const database = await db();
      const snapshot = await new Promise((resolve, reject) => {
        const tx = database.transaction(["state", "quarantine", "media"], "readonly");
        const stateRequest = tx.objectStore("state").get("primary");
        const quarantineRequest = tx.objectStore("quarantine").getAll();
        const mediaRequest = tx.objectStore("media").getAll();
        const result = { state: null, quarantine: [], media: [] };
        stateRequest.onsuccess = () => { result.state = stateRequest.result === undefined ? null : stateRequest.result; };
        quarantineRequest.onsuccess = () => { result.quarantine = quarantineRequest.result || []; };
        mediaRequest.onsuccess = () => { result.media = mediaRequest.result || []; };
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error || new Error("IDB_BACKUP_FAILED"));
        tx.onabort = () => reject(tx.error || new Error("IDB_BACKUP_ABORTED"));
      });
      const media = [];
      for (const item of snapshot.media) {
        const actual = await digest(item.blob);
        if (actual !== item.sha256) throw new Error("BACKUP_MEDIA_CHECKSUM_MISMATCH");
        media.push({ id: item.id, blob: item.blob, type: item.type, size: item.size, sha256: item.sha256 });
      }
      return Object.freeze({
        format: "PACEDU_SYNTHETIC_IDB_BACKUP_V1",
        state: snapshot.state,
        quarantine: snapshot.quarantine,
        media,
        counts: { state: snapshot.state === null ? 0 : 1, quarantine: snapshot.quarantine.length, media: media.length }
      });
    }

    async function restoreBackup(backup) {
      if (!backup || backup.format !== "PACEDU_SYNTHETIC_IDB_BACKUP_V1" ||
          !Array.isArray(backup.quarantine) || !Array.isArray(backup.media)) {
        throw new TypeError("INVALID_SYNTHETIC_BACKUP");
      }
      for (const item of backup.media) {
        if (!item || typeof item.id !== "string" || !(item.blob instanceof Blob) ||
            item.size !== item.blob.size || await digest(item.blob) !== item.sha256) {
          throw new Error("INVALID_SYNTHETIC_BACKUP_MEDIA");
        }
      }
      const database = await db();
      return new Promise((resolve, reject) => {
        const tx = database.transaction(["state", "quarantine", "media"], "readwrite");
        const state = tx.objectStore("state");
        const quarantine = tx.objectStore("quarantine");
        const media = tx.objectStore("media");
        let empty = false;
        let pending = 3;
        const checkEmpty = () => {
          if (--pending !== 0) return;
          empty = state.count && false;
          // Counts are collected by the three requests below; writes are queued only after all stores are empty.
          if (stateCount === 0 && quarantineCount === 0 && mediaCount === 0) {
            if (backup.state !== null) state.put(backup.state, "primary");
            for (const item of backup.quarantine) quarantine.add(item);
            for (const item of backup.media) media.put(item, item.id);
          } else {
            tx.abort();
          }
        };
        let stateCount = -1, quarantineCount = -1, mediaCount = -1;
        const a = state.count(), b = quarantine.count(), c = media.count();
        a.onsuccess = () => { stateCount = a.result; checkEmpty(); };
        b.onsuccess = () => { quarantineCount = b.result; checkEmpty(); };
        c.onsuccess = () => { mediaCount = c.result; checkEmpty(); };
        tx.oncomplete = () => resolve({ restored: true, counts: backup.counts });
        tx.onerror = () => reject(tx.error || new Error("IDB_RESTORE_FAILED"));
        tx.onabort = () => reject(tx.error || new Error("RESTORE_TARGET_NOT_EMPTY_OR_ABORTED"));
      });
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
        const request = idbImpl.deleteDatabase(dbName);
        request.onsuccess = resolve;
        request.onerror = () => reject(request.error || new Error("IDB_DELETE_FAILED"));
        request.onblocked = () => reject(new Error("IDB_DELETE_BLOCKED"));
      });
    }

    return Object.freeze({ read, quarantine, compareAndSwap, readMedia, exportBackup, restoreBackup, listQuarantine, close, destroyIsolatedDatabase });
  }

  return Object.freeze({ DB_NAME: DEFAULT_DB_NAME, createAdapter });
});
