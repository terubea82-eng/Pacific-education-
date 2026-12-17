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

  function parse(raw, key) {
    if (raw === null || raw === "") return [];
    var value;
    try {
      value = JSON.parse(raw);
    } catch (error) {
      var quarantineKey = PREFIX + encodeURIComponent(key) + ":" + Date.now();
      // If this copy fails (for example, quota exceeded), leave the source untouched.
      storage().setItem(quarantineKey, raw);
      var corrupt = new Error("EVIDENCE_STORE_CORRUPT");
      corrupt.key = key;
      corrupt.quarantineKey = quarantineKey;
      throw corrupt;
    }
    if (!Array.isArray(value)) {
      var invalidKey = PREFIX + encodeURIComponent(key) + ":" + Date.now();
      storage().setItem(invalidKey, raw);
      var invalid = new Error("EVIDENCE_STORE_INVALID_SHAPE");
      invalid.key = key;
      invalid.quarantineKey = invalidKey;
      throw invalid;
    }
    return value;
  }

  function read(key) {
    if (!key || typeof key !== "string") throw new Error("EVIDENCE_KEY_REQUIRED");
    return parse(storage().getItem(key), key);
  }

  function update(key, mutator) {
    if (!key || typeof key !== "string") return Promise.reject(new Error("EVIDENCE_KEY_REQUIRED"));
    if (typeof mutator !== "function") return Promise.reject(new Error("EVIDENCE_MUTATOR_REQUIRED"));
    var locks;
    try { locks = lockManager(); } catch (error) { return Promise.reject(error); }

    return locks.request("pacedu-evidence:" + key, { mode: "exclusive" }, function () {
      var store = storage();
      var before = store.getItem(key);
      var current = parse(before, key);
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

  function append(key, record) {
    return update(key, function (records) {
      records.push(record);
      return records;
    });
  }

  window.PacEduEvidenceStore = Object.freeze({
    version: VERSION,
    read: read,
    update: update,
    append: append,
    prototypeOnly: true,
    productionEligible: false
  });
})(window);
