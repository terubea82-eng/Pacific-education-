/* PacEdu shared evidence store — Stage 815 foundation.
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
    recover(key);\n    return parse(storage().getItem(key), key, "array");
  }

  function readObject(key) {
    if (!key || typeof key !== "string") throw new Error("EVIDENCE_KEY_REQUIRED");
    recover(key);\n    return parse(storage().getItem(key), key, "object");
  }

  function update(key, mutator) {
    if (!key || typeof key !== "string") return Promise.reject(new Error("EVIDENCE_KEY_REQUIRED"));
    if (typeof mutator !== "function") return Promise.reject(new Error("EVIDENCE_MUTATOR_REQUIRED"));
    var locks;
    try { locks = lockManager(); } catch (error) { return Promise.reject(error); }

    return locks.request("pacedu-evidence:" + key, { mode: "exclusive" }, function () {
      var store = storage();
      var before = store.getItem(key);
      var current = parse(before, key, "array");
      // Mutators receive a detached copy; they must return the complete next array.
      var next = mutator(current.slice());
      if (!Array.isArray(next)) throw new Error("EVIDENCE_UPDATE_MUST_RETURN_ARRAY");
      var serialized = JSON.stringify(next);
      store.setItem(key, serialized);
      if (store.getItem(key) !== serialized) {
        throw new Error("EVIDENCE_WRITE_VERIFICATION_FAILED");
      }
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
      var before = store.getItem(key);
      var current = parse(before, key, "object");
      var next = mutator(Object.assign({}, current));
      if (!next || typeof next !== "object" || Array.isArray(next)) throw new Error("EVIDENCE_UPDATE_MUST_RETURN_OBJECT");
      var serialized = JSON.stringify(next);
      store.setItem(key, serialized);
      if (store.getItem(key) !== serialized) throw new Error("EVIDENCE_WRITE_VERIFICATION_FAILED");
      return Object.keys(next).length;
    });
  }

  function append(key, record) {
    return update(key, function (records) {
      records.push(record);
      return records;
    });
  }

  window.PacEduEvidenceStore = Object.freeze({
    version: VERSION,
    read: read,
    readObject: readObject,
    update: update,
    updateObject: updateObject,
    append: append,
    prototypeOnly: true,
    productionEligible: false
  });
})(window);
