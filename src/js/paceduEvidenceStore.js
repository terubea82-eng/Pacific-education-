/* PacEdu shared evidence store — Stage 815 foundation.\n * Stage 818 backup checksums detect accidental corruption; they are not signatures.
 * Prototype/pilot compatibility layer; not a production backend.
 *
 * Safety contract:
 * - Never convert malformed JSON into an empty collection.
 * - Never truncate evidence to a fixed record count.
 * - Serialize read/modify/write through the Web Locks API.
 * - Fail closed when cross-tab locking is unavailable.
 * - Preserve malformed raw bytes in a quarantine key before reporting corruption.
 * - Do not claim server durability; localStorage remains device-local.
 */
(function (window) {
  "use strict";

  var VERSION = "0.1.0";
  var PREFIX = "paceduEvidenceQuarantineV1:";

  function storage() {
    if (!window.localStorage) throw new Error("EVIDENCE_STORAGE_UNAVAILABLE");
    return window.localStorage;
  }

  function lockManager() {
    var manager = window.navigator && window.navigator.locks;
    if (!manager || typeof manager.request !== "function") {
      throw new Error("EVIDENCE_CONCURRENCY_UNAVAILABLE");
    }
    return manager;
  }

  function quarantine(raw, key, reason) {
    var store = storage();
    var base = PREFIX + encodeURIComponent(key) + ":" + Date.now();
    var quarantineKey = base;
    var suffix = 0;
    while (store.getItem(quarantineKey) !== null) {
      suffix += 1;
      quarantineKey = base + ":" + suffix;
    }
    store.setItem(quarantineKey, raw);
    var error = new Error(reason);
    error.key = key;
    error.quarantineKey = quarantineKey;
    throw error;
  }

  function journalKey(key) {
    return "paceduEvidenceWriteJournalV1:" + encodeURIComponent(key);
  }

  // Resolve a write that may have been interrupted after the data write but
  // before journal cleanup. Unexpected bytes are never overwritten.
  function recover(key) {
    var store = storage();
    var jKey = journalKey(key);
    var rawJournal = store.getItem(jKey);
    if (rawJournal === null) return;
    var journal;
    try { journal = JSON.parse(rawJournal); }
    catch (error) { quarantine(rawJournal, jKey, "EVIDENCE_RECOVERY_JOURNAL_CORRUPT"); }
    if (!journal || typeof journal !== "object" ||
        !(journal.before === null || typeof journal.before === "string") ||
        typeof journal.after !== "string") {
      quarantine(rawJournal, jKey, "EVIDENCE_RECOVERY_JOURNAL_INVALID");
    }
    var current = store.getItem(key);
    if (current !== journal.before && current !== journal.after) {
      var conflict = new Error("EVIDENCE_RECOVERY_CONFLICT");
      conflict.key = key;
      conflict.journalKey = jKey;
      throw conflict;
    }
    // If current equals after, the data write completed; if it equals before,
    // it did not. Both states are safe to resume without replaying a mutator.
    store.removeItem(jKey);
  }

  function journaledWrite(key, before, serialized) {
    var store = storage();
    var jKey = journalKey(key);
    store.setItem(jKey, JSON.stringify({ before: before, after: serialized }));
    try {
      store.setItem(key, serialized);
      if (store.getItem(key) !== serialized) {
        throw new Error("EVIDENCE_WRITE_VERIFICATION_FAILED");
      }
    } catch (error) {
      // A failed data write leaves the original bytes intact; clear the intent
      // record when possible. If cleanup itself fails, recover() resolves it.
      try { store.removeItem(jKey); } catch (cleanupError) {}
      throw error;
    }
    // If this cleanup is interrupted, the next read/update resolves the journal.
    store.removeItem(jKey);
  }

  function parse(raw, key, expected) {
    if (raw === null || raw === "") return expected === "array" ? [] : {};
    var value;
    try { value = JSON.parse(raw); }
    catch (error) { quarantine(raw, key, "EVIDENCE_STORE_CORRUPT"); }
    var valid = expected === "array" ? Array.isArray(value) :
      expected === "object" && value !== null && typeof value === "object" && !Array.isArray(value);
    if (!valid) quarantine(raw, key, "EVIDENCE_STORE_INVALID_SHAPE");
    return value;
  }

  function read(key) {
    if (!key || typeof key !== "string") throw new Error("EVIDENCE_KEY_REQUIRED");
    recover(key);
    return parse(storage().getItem(key), key, "array");
  }

  function readObject(key) {
    if (!key || typeof key !== "string") throw new Error("EVIDENCE_KEY_REQUIRED");
    recover(key);
    return parse(storage().getItem(key), key, "object");
  }

  function update(key, mutator) {
    if (!key || typeof key !== "string") return Promise.reject(new Error("EVIDENCE_KEY_REQUIRED"));
    if (typeof mutator !== "function") return Promise.reject(new Error("EVIDENCE_MUTATOR_REQUIRED"));
    var locks;
    try { locks = lockManager(); } catch (error) { return Promise.reject(error); }

    return locks.request("pacedu-evidence:" + key, { mode: "exclusive" }, function () {
      var store = storage();
      recover(key);
      var before = store.getItem(key);
      var current = parse(before, key, "array");
      // Mutators receive a detached copy; they must return the complete next array.
      var next = mutator(current.slice());
      if (!Array.isArray(next)) throw new Error("EVIDENCE_UPDATE_MUST_RETURN_ARRAY");
      var serialized = JSON.stringify(next);
      journaledWrite(key, before, serialized);
      return next.length;
    });
  }

  function updateObject(key, mutator) {
    if (!key || typeof key !== "string") return Promise.reject(new Error("EVIDENCE_KEY_REQUIRED"));
    if (typeof mutator !== "function") return Promise.reject(new Error("EVIDENCE_MUTATOR_REQUIRED"));
    var locks;
    try { locks = lockManager(); } catch (error) { return Promise.reject(error); }
    return locks.request("pacedu-evidence:" + key, { mode: "exclusive" }, function () {
      var store = storage();
      recover(key);
      var before = store.getItem(key);
      var current = parse(before, key, "object");
      var next = mutator(Object.assign({}, current));
      if (!next || typeof next !== "object" || Array.isArray(next)) throw new Error("EVIDENCE_UPDATE_MUST_RETURN_OBJECT");
      var serialized = JSON.stringify(next);
      journaledWrite(key, before, serialized);
      return Object.keys(next).length;
    });
  }

  function append(key, record) {
    return update(key, function (records) {
      records.push(record);
      return records;
    });
  }


  function checksum(value) {
    // FNV-1a is an accidental-corruption check, not a cryptographic signature.
    var hash = 2166136261;
    for (var i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function withLocks(keys, callback) {
    var locks = lockManager();
    var ordered = keys.slice().sort();
    function acquire(index) {
      if (index >= ordered.length) return callback();
      return locks.request("pacedu-evidence:" + ordered[index], { mode: "exclusive" }, function () {
        return acquire(index + 1);
      });
    }
    return acquire(0);
  }

  function evidenceKind(raw) {
    if (raw === null) return "missing";
    try {
      var value = JSON.parse(raw);
      if (Array.isArray(value)) return "array";
      if (value && typeof value === "object") return "object";
    } catch (error) {}
    return "corrupt";
  }

  function exportEvidence(keys) {
    if (!Array.isArray(keys) || keys.length === 0 ||
        keys.some(function (key) { return typeof key !== "string" || !key; }) ||
        new Set(keys).size !== keys.length) {
      return Promise.reject(new Error("EVIDENCE_EXPORT_KEYS_INVALID"));
    }
    return withLocks(keys, function () {
      var store = storage();
      var records = keys.slice().sort().map(function (key) {
        recover(key);
        var raw = store.getItem(key);
        return { key: key, kind: evidenceKind(raw), raw: raw,
          checksum: checksum(raw === null ? "" : raw) };
      });
      return JSON.stringify({ format: "pacedu-evidence-backup", version: 1,
        exportedAt: new Date().toISOString(), records: records });
    });
  }


  // Copy a legacy localStorage evidence key into a canonical key without
  // deleting the source. Conflicts are reported; existing target bytes win.
  function migrateEvidenceKey(sourceKey, targetKey, expectedKind) {
    if (typeof sourceKey !== "string" || !sourceKey ||
        typeof targetKey !== "string" || !targetKey || sourceKey === targetKey ||
        (expectedKind !== "array" && expectedKind !== "object")) {
      return Promise.reject(new Error("EVIDENCE_MIGRATION_ARGUMENTS_INVALID"));
    }
    return withLocks([sourceKey, targetKey], function () {
      var store = storage();
      recover(sourceKey);
      recover(targetKey);
      var sourceRaw = store.getItem(sourceKey);
      if (sourceRaw === null) return { status: "source-missing" };
      parse(sourceRaw, sourceKey, expectedKind);
      var targetRaw = store.getItem(targetKey);
      if (targetRaw === sourceRaw) return { status: "already-migrated" };
      if (targetRaw !== null) return { status: "target-conflict" };
      journaledWrite(targetKey, null, sourceRaw);
      return { status: "copied", sourcePreserved: true };
    });
  }

  function restoreEvidence(backupText) {
    if (typeof backupText !== "string") return Promise.reject(new Error("EVIDENCE_BACKUP_REQUIRED"));
    var backup;
    try { backup = JSON.parse(backupText); }
    catch (error) { return Promise.reject(new Error("EVIDENCE_BACKUP_INVALID_JSON")); }
    if (!backup || backup.format !== "pacedu-evidence-backup" || backup.version !== 1 ||
        !Array.isArray(backup.records)) {
      return Promise.reject(new Error("EVIDENCE_BACKUP_UNSUPPORTED"));
    }
    var seen = new Set();
    var restored = 0;
    var unchanged = 0;
    var conflicts = [];
    var quarantined = 0;
    var records = backup.records.slice().sort(function (a, b) {
      return String(a && a.key).localeCompare(String(b && b.key));
    });
    return records.reduce(function (chain, record) {
      return chain.then(function () {
        if (!record || typeof record.key !== "string" || !record.key ||
            seen.has(record.key) || !(record.raw === null || typeof record.raw === "string")) {
          try { quarantine(JSON.stringify(record), "restore-record", "EVIDENCE_BACKUP_RECORD_INVALID"); }
          catch (error) { if (!error.quarantineKey) throw error; }
          quarantined += 1;
          return;
        }
        seen.add(record.key);
        var raw = record.raw;
        if (record.checksum !== checksum(raw === null ? "" : raw) ||
            record.kind !== evidenceKind(raw)) {
          try { quarantine(JSON.stringify(record), record.key, "EVIDENCE_BACKUP_CHECKSUM_OR_SHAPE_INVALID"); }
          catch (error) { if (!error.quarantineKey) throw error; }
          quarantined += 1;
          return;
        }
        if (record.kind === "corrupt") {
          try { quarantine(raw, record.key, "EVIDENCE_BACKUP_CONTAINS_CORRUPT_RECORD"); }
          catch (error) { if (!error.quarantineKey) throw error; }
          quarantined += 1;
          return;
        }
        return withLocks([record.key], function () {
          var store = storage();
          recover(record.key);
          var current = store.getItem(record.key);
          if (current === raw) { unchanged += 1; return; }
          if (current !== null) { conflicts.push(record.key); return; }
          if (raw !== null) {
            journaledWrite(record.key, null, raw);
            restored += 1;
          }
        });
      });
    }, Promise.resolve()).then(function () {
      return { restored: restored, unchanged: unchanged, conflicts: conflicts,
        quarantined: quarantined };
    });
  }

  window.PacEduEvidenceStore = Object.freeze({
    version: VERSION,
    read: read,
    readObject: readObject,
    update: update,
    updateObject: updateObject,
    append: append,
    exportEvidence: exportEvidence,
    restoreEvidence: restoreEvidence,\n    migrateEvidenceKey: migrateEvidenceKey,
    prototypeOnly: true,
    productionEligible: false
  });
})(window);
