/* PacEdu evidence migration coordinator.
 * Explicit-call only. It is not loaded by the live app and does not delete,
 * rewrite, or replace legacy localStorage. A failed check keeps readiness closed.
 */
(function (window) {
  "use strict";

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function stableStringify(value) {
    function normalize(item) {
      if (Array.isArray(item)) return item.map(normalize);
      if (item && typeof item === "object") {
        var sorted = {};
        Object.keys(item).sort().forEach(function (key) { sorted[key] = normalize(item[key]); });
        return sorted;
      }
      return item;
    }
    return JSON.stringify(normalize(value));
  }

  function create(options) {
    options = options || {};
    var store = options.store;
    var storage = options.storage || window.localStorage;
    var keys = Array.isArray(options.keys) ? options.keys.slice() : [];
    var runPromise = null;
    var state = {
      status: "NOT_STARTED",
      ready: false,
      checkedKeys: [],
      error: null,
      prototype: true
    };

    function snapshot() {
      return clone(state);
    }

    function block(reason, key) {
      state.status = "BLOCKED";
      state.ready = false;
      state.error = reason;
      if (key) state.failedKey = key;
      return snapshot();
    }

    function verifyKey(key) {
      var rawBefore;
      try { rawBefore = storage.getItem(key); }
      catch (error) { return Promise.resolve({ success: false, reason: "LEGACY_READ_FAILED", key: key }); }

      if (rawBefore === null) {
        state.checkedKeys.push({ key: key, status: "NO_LEGACY_DATA", verified: true });
        return Promise.resolve({ success: true });
      }

      return Promise.resolve().then(function () {
        return store.migrateLegacy(storage, key);
      }).then(function (migration) {
        if (!migration || migration.success !== true) {
          return { success: false, reason: migration && migration.reason || "LEGACY_MIGRATION_FAILED", key: key };
        }
        if (migration.status === "QUARANTINED") {
          return { success: false, reason: "LEGACY_QUARANTINED_REVIEW_REQUIRED", key: key };
        }
        if (migration.status !== "MIGRATED" && migration.status !== "ALREADY_MIGRATED") {
          return { success: false, reason: "LEGACY_MIGRATION_STATUS_UNVERIFIED", key: key };
        }

        var rawAfter;
        try { rawAfter = storage.getItem(key); }
        catch (error) { return { success: false, reason: "LEGACY_RECHECK_FAILED", key: key }; }
        if (rawAfter !== rawBefore) {
          return { success: false, reason: "LEGACY_SOURCE_CHANGED_DURING_PREPARE", key: key };
        }

        return store.list().then(function (listed) {
          if (!listed || listed.success !== true || !Array.isArray(listed.items)) {
            return { success: false, reason: "INDEXEDDB_VERIFICATION_READ_FAILED", key: key };
          }
          var migratedRecords = listed.items.filter(function (item) {
            return item && item.legacySourceKey === key;
          });
          var expected = Number(migration.migrated) || 0;
          if (migratedRecords.length !== expected) {
            return {
              success: false,
              reason: "LEGACY_MIGRATION_COUNT_MISMATCH",
              key: key,
              expected: expected,
              actual: migratedRecords.length
            };
          }
          var sourceRecords;
          try { sourceRecords = JSON.parse(rawBefore); }
          catch (error) { return { success: false, reason: "LEGACY_SOURCE_PARSE_FAILED", key: key }; }
          if (!Array.isArray(sourceRecords) || sourceRecords.length !== expected) {
            return { success: false, reason: "LEGACY_SOURCE_SHAPE_MISMATCH", key: key };
          }
          migratedRecords.sort(function (a, b) { return a.legacyIndex - b.legacyIndex; });
          for (var i = 0; i < expected; i++) {
            if (migratedRecords[i].legacyIndex !== i) {
              return { success: false, reason: "LEGACY_MIGRATION_INDEX_GAP", key: key };
            }
            if (stableStringify(migratedRecords[i].payload) !== stableStringify(sourceRecords[i])) {
              return { success: false, reason: "LEGACY_MIGRATION_PAYLOAD_MISMATCH", key: key, index: i };
            }
          }
          state.checkedKeys.push({ key: key, status: migration.status, migrated: expected, verified: true });
          return { success: true };
        }).catch(function () {
          return { success: false, reason: "INDEXEDDB_VERIFICATION_READ_FAILED", key: key };
        });
      }).catch(function () {
        return { success: false, reason: "LEGACY_MIGRATION_FAILED", key: key };
      });
    }

    function prepare() {
      if (state.ready) return Promise.resolve(snapshot());
      if (runPromise) return runPromise;
      state = {
        status: "PREPARING",
        ready: false,
        checkedKeys: [],
        error: null,
        prototype: true
      };

      if (!store || typeof store.migrateLegacy !== "function" || typeof store.list !== "function") {
        return Promise.resolve(block("EVIDENCE_STORE_UNAVAILABLE"));
      }
      if (!storage || typeof storage.getItem !== "function") {
        return Promise.resolve(block("LEGACY_STORAGE_UNAVAILABLE"));
      }
      if (!keys.length || keys.some(function (key) { return typeof key !== "string" || !key.trim(); })) {
        return Promise.resolve(block("LEGACY_KEYS_REQUIRED"));
      }
      if (keys.some(function (key, index) { return keys.indexOf(key) !== index; })) {
        return Promise.resolve(block("DUPLICATE_LEGACY_KEY"));
      }

      runPromise = keys.reduce(function (chain, key) {
        return chain.then(function (prior) {
          if (!prior.success) return prior;
          return verifyKey(key);
        });
      }, Promise.resolve({ success: true })).then(function (result) {
        if (!result.success) {
          var failed = block(result.reason, result.key);
          if (result.expected !== undefined) failed.expected = result.expected;
          if (result.actual !== undefined) failed.actual = result.actual;
          runPromise = null;
          return failed;
        }
        state.status = "READY";
        state.ready = true;
        state.error = null;
        return snapshot();
      }).catch(function () {
        runPromise = null;
        return block("MIGRATION_PREPARATION_FAILED");
      });
      return runPromise;
    }

    return Object.freeze({
      prepare: prepare,
      getStatus: snapshot,
      isReady: function () { return state.ready === true; },
      productionApproved: false
    });
  }

  window.PacificEducationEvidenceMigrationCoordinator = Object.freeze({
    create: create,
    productionApproved: false
  });
})(window);
