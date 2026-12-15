/* PacEdu IndexedDB evidence-store foundation.
 * Prototype-only storage primitive. This module does not migrate automatically,
 * delete legacy localStorage, authorize learners, or enable production sync.
 */
(function (window) {
  "use strict";

  var DB_VERSION = 1;
  var EVIDENCE = "evidence";
  var META = "metadata";
  var QUARANTINE = "quarantine";
  var MAX_RECORD_BYTES = 131072;

  function makeError(reason, extra) {
    var result = { success: false, reason: reason, prototype: true };
    if (extra) Object.keys(extra).forEach(function (key) { result[key] = extra[key]; });
    return result;
  }

  function stableStringify(value) {
    var json = JSON.stringify(value);
    if (typeof json !== "string") return json;
    var parsed = JSON.parse(json);
    function normalize(item) {
      if (Array.isArray(item)) return item.map(normalize);
      if (item && typeof item === "object") {
        var sorted = {};
        Object.keys(item).sort().forEach(function (key) { sorted[key] = normalize(item[key]); });
        return sorted;
      }
      return item;
    }
    return JSON.stringify(normalize(parsed));
  }

  function hashText(value) {
    var hash = 2166136261;
    for (var i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  function create(options) {
    options = options || {};
    var factory = options.indexedDB || window.indexedDB;
    var databaseName = options.databaseName || "PacEduEvidenceStore";
    var databasePromise = null;

    function open() {
      if (!factory) return Promise.reject(new Error("INDEXEDDB_UNAVAILABLE"));
      if (databasePromise) return databasePromise;
      databasePromise = new Promise(function (resolve, reject) {
        var request;
        try { request = factory.open(databaseName, DB_VERSION); }
        catch (error) { reject(error); return; }
        request.onupgradeneeded = function () {
          var db = request.result;
          if (!db.objectStoreNames.contains(EVIDENCE)) db.createObjectStore(EVIDENCE, { keyPath: "eventId" });
          if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: "key" });
          if (!db.objectStoreNames.contains(QUARANTINE)) db.createObjectStore(QUARANTINE, { keyPath: "id", autoIncrement: true });
        };
        request.onsuccess = function () {
          var db = request.result;
          db.onversionchange = function () { db.close(); databasePromise = null; };
          resolve(db);
        };
        request.onerror = function () { databasePromise = null; reject(request.error || new Error("INDEXEDDB_OPEN_FAILED")); };
        request.onblocked = function () { databasePromise = null; reject(new Error("INDEXEDDB_OPEN_BLOCKED")); };
      });
      return databasePromise;
    }

    function validateRecord(record) {
      if (!record || typeof record !== "object" || Array.isArray(record)) return "INVALID_RECORD";
      if (typeof record.eventId !== "string" || !record.eventId.trim() || record.eventId.length > 256) return "EVENT_ID_REQUIRED";
      var serialized;
      try { serialized = JSON.stringify(record); } catch (error) { return "RECORD_NOT_SERIALIZABLE"; }
      if (typeof serialized !== "string" || serialized.length > MAX_RECORD_BYTES) return "RECORD_TOO_LARGE";
      return null;
    }

    function append(record) {
      var invalid = validateRecord(record);
      if (invalid) return Promise.resolve(makeError(invalid));
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var tx;
          var duplicate = false;
          var collision = false;
          var failure = null;
          try {
            tx = db.transaction([EVIDENCE], "readwrite");
            var store = tx.objectStore(EVIDENCE);
            var get = store.get(record.eventId);
            get.onsuccess = function () {
              if (get.result) {
                duplicate = true;
                if (stableStringify(get.result) !== stableStringify(record)) collision = true;
                return;
              }
              store.add(record);
            };
            get.onerror = function () { failure = "INDEXEDDB_READ_FAILED"; };
            tx.oncomplete = function () {
              if (collision) { resolve(makeError("EVENT_ID_COLLISION", { eventId: record.eventId })); return; }
              resolve(duplicate ? { success: true, duplicate: true, eventId: record.eventId, prototype: true } :
                { success: true, duplicate: false, eventId: record.eventId, prototype: true });
            };
            tx.onerror = tx.onabort = function () {
              resolve(makeError(failure || "INDEXEDDB_TRANSACTION_FAILED"));
            };
          } catch (error) { resolve(makeError("INDEXEDDB_TRANSACTION_FAILED")); }
        });
      }).catch(function () { return makeError("INDEXEDDB_OPEN_FAILED"); });
    }

    function list() {
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var tx = db.transaction([EVIDENCE], "readonly");
          var request = tx.objectStore(EVIDENCE).getAll();
          request.onsuccess = function () { resolve({ success: true, items: request.result || [], prototype: true }); };
          request.onerror = function () { resolve(makeError("INDEXEDDB_READ_FAILED")); };
          tx.onabort = function () { resolve(makeError("INDEXEDDB_TRANSACTION_FAILED")); };
        });
      }).catch(function () { return makeError("INDEXEDDB_OPEN_FAILED"); });
    }

    function migrateLegacy(localStorage, key) {
      if (!localStorage || typeof key !== "string" || !key) return Promise.resolve(makeError("INVALID_MIGRATION_SOURCE"));
      var raw;
      try { raw = localStorage.getItem(key); }
      catch (error) { return Promise.resolve(makeError("LEGACY_READ_FAILED")); }
      if (raw === null) return Promise.resolve({ success: true, status: "NO_LEGACY_DATA", migrated: 0, prototype: true });

      var parsed = null;
      var parseError = false;
      try { parsed = JSON.parse(raw); } catch (error) { parseError = true; }
      var validArray = !parseError && Array.isArray(parsed);
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var tx;
          var result = null;
          try {
            tx = db.transaction([EVIDENCE, META, QUARANTINE], "readwrite");
            var meta = tx.objectStore(META);
            var markerKey = "legacy-migration:" + key;
            var currentRawHash = hashText(raw);
            var markerRequest = meta.get(markerKey);
            markerRequest.onsuccess = function () {
              if (markerRequest.result) {
                if (markerRequest.result.rawHash !== currentRawHash) {
                  result = makeError("LEGACY_SOURCE_CHANGED", {
                    sourceKey: key,
                    previousHash: markerRequest.result.rawHash,
                    currentHash: currentRawHash
                  });
                  return;
                }
                result = { success: true, status: "ALREADY_MIGRATED", migrated: markerRequest.result.migrated || 0, prototype: true };
                return;
              }
              if (!validArray) {
                tx.objectStore(QUARANTINE).add({
                  sourceKey: key,
                  rawValue: raw,
                  reason: parseError ? "MALFORMED_JSON" : "WRONG_SHAPE",
                  capturedAt: new Date().toISOString()
                });
                result = { success: true, status: "QUARANTINED", migrated: 0, prototype: true };
              } else {
                var evidence = tx.objectStore(EVIDENCE);
                var rawHash = hashText(raw);
                parsed.forEach(function (item, index) {
                  evidence.add({
                    eventId: "legacy:" + hashText(key) + ":" + rawHash + ":" + index,
                    legacySourceKey: key,
                    legacyIndex: index,
                    payload: item
                  });
                });
                result = { success: true, status: "MIGRATED", migrated: parsed.length, prototype: true };
              }
              meta.put({
                key: markerKey,
                status: result.status,
                migrated: result.migrated,
                rawHash: currentRawHash,
                completedAt: new Date().toISOString()
              });
            };
            markerRequest.onerror = function () { tx.abort(); };
            tx.oncomplete = function () { resolve(result || makeError("MIGRATION_RESULT_MISSING")); };
            tx.onerror = tx.onabort = function () { resolve(makeError("MIGRATION_TRANSACTION_FAILED")); };
          } catch (error) { resolve(makeError("MIGRATION_TRANSACTION_FAILED")); }
        });
      }).catch(function () { return makeError("INDEXEDDB_OPEN_FAILED"); });
    }

    function backup() {
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var tx;
          var snapshot = null;
          try {
            tx = db.transaction([EVIDENCE, META, QUARANTINE], "readonly");
            var evidenceRequest = tx.objectStore(EVIDENCE).getAll();
            var metadataRequest = tx.objectStore(META).getAll();
            var quarantineRequest = tx.objectStore(QUARANTINE).getAll();
            tx.oncomplete = function () {
              var payload = {
                format: "PACEDU_EVIDENCE_BACKUP",
                schemaVersion: DB_VERSION,
                sourceDatabase: databaseName,
                exportedAt: new Date().toISOString(),
                evidence: evidenceRequest.result || [],
                metadata: metadataRequest.result || [],
                quarantine: quarantineRequest.result || []
              };
              snapshot = {
                format: payload.format,
                schemaVersion: payload.schemaVersion,
                sourceDatabase: payload.sourceDatabase,
                exportedAt: payload.exportedAt,
                evidence: payload.evidence,
                metadata: payload.metadata,
                quarantine: payload.quarantine,
                checksum: hashText(stableStringify(payload))
              };
              resolve({ success: true, snapshot: snapshot, prototype: true });
            };
            tx.onerror = tx.onabort = function () { resolve(makeError("BACKUP_READ_FAILED")); };
          } catch (error) { resolve(makeError("BACKUP_READ_FAILED")); }
        });
      }).catch(function () { return makeError("INDEXEDDB_OPEN_FAILED"); });
    }

    function restoreBackup(snapshot) {
      if (!snapshot || typeof snapshot !== "object" || snapshot.format !== "PACEDU_EVIDENCE_BACKUP" ||
          snapshot.schemaVersion !== DB_VERSION || !Array.isArray(snapshot.evidence) ||
          !Array.isArray(snapshot.metadata) || !Array.isArray(snapshot.quarantine) ||
          typeof snapshot.checksum !== "string") {
        return Promise.resolve(makeError("INVALID_BACKUP_FORMAT"));
      }
      var payload = {
        format: snapshot.format,
        schemaVersion: snapshot.schemaVersion,
        sourceDatabase: snapshot.sourceDatabase,
        exportedAt: snapshot.exportedAt,
        evidence: snapshot.evidence,
        metadata: snapshot.metadata,
        quarantine: snapshot.quarantine
      };
      if (hashText(stableStringify(payload)) !== snapshot.checksum) {
        return Promise.resolve(makeError("BACKUP_CHECKSUM_MISMATCH"));
      }
      for (var i = 0; i < snapshot.evidence.length; i++) {
        if (validateRecord(snapshot.evidence[i])) return Promise.resolve(makeError("INVALID_BACKUP_EVIDENCE"));
      }
      for (var m = 0; m < snapshot.metadata.length; m++) {
        if (!snapshot.metadata[m] || typeof snapshot.metadata[m].key !== "string" || !snapshot.metadata[m].key) {
          return Promise.resolve(makeError("INVALID_BACKUP_METADATA"));
        }
      }
      for (var q = 0; q < snapshot.quarantine.length; q++) {
        if (!snapshot.quarantine[q] || typeof snapshot.quarantine[q] !== "object" ||
            typeof snapshot.quarantine[q].sourceKey !== "string" ||
            typeof snapshot.quarantine[q].rawValue !== "string") {
          return Promise.resolve(makeError("INVALID_BACKUP_QUARANTINE"));
        }
      }
      return open().then(function (db) {
        return new Promise(function (resolve) {
          var tx;
          var occupied = false;
          var failureReason = "BACKUP_RESTORE_TRANSACTION_FAILED";
          try {
            tx = db.transaction([EVIDENCE, META, QUARANTINE], "readwrite");
            var evidence = tx.objectStore(EVIDENCE);
            var metadata = tx.objectStore(META);
            var quarantine = tx.objectStore(QUARANTINE);
            tx.oncomplete = function () {
              if (occupied) { resolve(makeError("RESTORE_TARGET_NOT_EMPTY")); return; }
              resolve({ success: true, restored: {
                evidence: snapshot.evidence.length,
                metadata: snapshot.metadata.length,
                quarantine: snapshot.quarantine.length
              }, prototype: true });
            };
            tx.onabort = tx.onerror = function () { resolve(makeError(failureReason)); };
            // Queue inserts only after all three stores have confirmed an empty target.
            var counts = 0;
            function maybeRestore() {
              counts++;
              if (counts !== 3) return;
              if (occupied) { failureReason = "RESTORE_TARGET_NOT_EMPTY"; tx.abort(); return; }
              snapshot.evidence.forEach(function (record) { evidence.add(record); });
              snapshot.metadata.forEach(function (record) { metadata.add(record); });
              snapshot.quarantine.forEach(function (record) { quarantine.add(record); });
            }
            [evidence, metadata, quarantine].forEach(function (store) {
              var count = store.count();
              count.onsuccess = function () {
                if (count.result !== 0) occupied = true;
                maybeRestore();
              };
              count.onerror = function () { failureReason = "BACKUP_RESTORE_PREFLIGHT_FAILED"; tx.abort(); };
            });
          } catch (error) { resolve(makeError("BACKUP_RESTORE_TRANSACTION_FAILED")); }
        });
      }).catch(function () { return makeError("INDEXEDDB_OPEN_FAILED"); });
    }

    function close() {
      if (!databasePromise) return Promise.resolve();
      return databasePromise.then(function (db) { db.close(); databasePromise = null; }).catch(function () { databasePromise = null; });
    }

    return Object.freeze({
      open: open,
      append: append,
      list: list,
      migrateLegacy: migrateLegacy,
      backup: backup,
      restoreBackup: restoreBackup,
      close: close,
      databaseName: databaseName,
      productionApproved: false
    });
  }

  window.PacificEducationEvidenceStore = Object.freeze({
    create: create,
    productionApproved: false,
    maxRecordBytes: MAX_RECORD_BYTES
  });
})(window);
