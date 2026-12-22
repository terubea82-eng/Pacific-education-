/* PacEdu shared evidence storage safety layer.
 * Pilot/local-device storage only; this is not a server transaction or backup service.
 * Legacy JSON arrays/objects remain unchanged for backward compatibility.
 */
(function (global) {
  "use strict";
  var VERSION = "1.0.0";
  function storage() { return global.localStorage; }
  function rawValue(key) { return storage().getItem(key); }
  function decode(raw, fallback) {
    if (raw === null) return { ok: true, value: fallback, empty: true };
    try { return { ok: true, value: JSON.parse(raw), empty: false }; }
    catch (_) { return { ok: false, value: null, empty: false, reason: "CORRUPT_JSON" }; }
  }
  function read(key, fallback) {
    if (!key || typeof key !== "string") return { ok: false, reason: "INVALID_KEY" };
    var raw;
    try { raw = rawValue(key); } catch (_) { return { ok: false, reason: "STORAGE_READ_FAILED" }; }
    var parsed = decode(raw, fallback);
    return { ok: parsed.ok, key: key, value: parsed.value, raw: raw, empty: parsed.empty, reason: parsed.reason || null };
  }
  function write(key, value, expectedRaw) {
    if (!key || typeof key !== "string") return { ok: false, reason: "INVALID_KEY" };
    var before;
    try { before = rawValue(key); } catch (_) { return { ok: false, reason: "STORAGE_READ_FAILED" }; }
    var parsed = decode(before, null);
    if (!parsed.ok) return { ok: false, reason: "CORRUPT_DATA_PRESERVED" };
    if (arguments.length >= 3 && before !== expectedRaw) return { ok: false, reason: "WRITE_CONFLICT" };
    var serialized;
    try { serialized = JSON.stringify(value); } catch (_) { return { ok: false, reason: "SERIALIZATION_FAILED" }; }
    if (typeof serialized !== "string") return { ok: false, reason: "SERIALIZATION_FAILED" };
    try { storage().setItem(key, serialized); } catch (_) { return { ok: false, reason: "STORAGE_WRITE_FAILED" }; }
    var after;
    try { after = rawValue(key); } catch (_) { return { ok: false, reason: "WRITE_VERIFY_FAILED" }; }
    if (after !== serialized) return { ok: false, reason: "WRITE_VERIFY_FAILED" };
    return { ok: true, key: key, raw: after };
  }
  function exportRaw(key) {
    if (!key || typeof key !== "string") return { ok: false, reason: "INVALID_KEY" };
    var raw;
    try { raw = rawValue(key); } catch (_) { return { ok: false, reason: "STORAGE_READ_FAILED" }; }
    if (raw === null) return { ok: false, reason: "KEY_NOT_FOUND", key: key };
    return { ok: true, key: key, raw: raw, parsed: decode(raw, null).ok, version: VERSION };
  }
  function restore(key, raw, expectedCurrentRaw) {
    if (!key || typeof key !== "string" || typeof raw !== "string") return { ok: false, reason: "INVALID_RESTORE_INPUT" };
    if (!decode(raw, null).ok) return { ok: false, reason: "RESTORE_DATA_CORRUPT" };
    var current;
    try { current = rawValue(key); } catch (_) { return { ok: false, reason: "STORAGE_READ_FAILED" }; }
    if (arguments.length < 3 && current !== null) return { ok: false, reason: "RESTORE_TARGET_NOT_EMPTY" };
    if (arguments.length >= 3 && current !== expectedCurrentRaw) return { ok: false, reason: "WRITE_CONFLICT" };
    try { storage().setItem(key, raw); } catch (_) { return { ok: false, reason: "STORAGE_WRITE_FAILED" }; }
    try {
      if (rawValue(key) !== raw) return { ok: false, reason: "RESTORE_VERIFY_FAILED" };
    } catch (_) { return { ok: false, reason: "RESTORE_VERIFY_FAILED" }; }
    return { ok: true, key: key, restored: true };
  }
  function update(key, fallback, mutator) {
    if (typeof mutator !== "function") return { ok: false, reason: "INVALID_MUTATOR" };
    var snapshot = read(key, fallback);
    if (!snapshot.ok) return { ok: false, reason: snapshot.reason, key: key };
    var next;
    try { next = mutator(snapshot.value); } catch (_) { return { ok: false, reason: "UPDATE_FAILED", key: key }; }
    return write(key, next, snapshot.raw);
  }
  function quarantine(key, fallback) {
    var snapshot = read(key, fallback);
    if (snapshot.ok || snapshot.reason !== "CORRUPT_JSON") return { ok: false, reason: snapshot.reason || "NOT_CORRUPT", key: key };
    var stamp = new Date().toISOString().replace(/[^0-9A-Za-z]/g, "");
    var base = key + "::quarantine::" + stamp;
    var backupKey = base, suffix = 0;
    try {
      while (rawValue(backupKey) !== null) { suffix += 1; backupKey = base + "-" + suffix; }
      storage().setItem(backupKey, snapshot.raw);
      if (rawValue(backupKey) !== snapshot.raw) return { ok: false, reason: "QUARANTINE_VERIFY_FAILED", key: key };
      if (rawValue(key) !== snapshot.raw) return { ok: false, reason: "WRITE_CONFLICT", key: key, backupKey: backupKey };
      var replacement = JSON.stringify(fallback);
      storage().setItem(key, replacement);
      if (rawValue(key) !== replacement) return { ok: false, reason: "RESTORE_VERIFY_FAILED", key: key, backupKey: backupKey };
      return { ok: true, key: key, backupKey: backupKey, reason: "QUARANTINED" };
    } catch (_) {
      return { ok: false, reason: "QUARANTINE_STORAGE_FAILED", key: key };
    }
  }
  global.PacEduEvidenceStore = Object.freeze({
    version: VERSION,
    read: read,
    write: write,
    update: update,
    exportRaw: exportRaw,
    restore: restore,
    quarantine: quarantine
  });
})(typeof window !== "undefined" ? window : globalThis);
