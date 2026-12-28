/* PacEdu — runtime legacy-evidence migration bootstrap.
 * Copies a verified snapshot into IndexedDB without deleting or rewriting localStorage.
 * Large data-URL media is represented by a type/size manifest; the original media
 * remains untouched in its legacy source until a dedicated media migration is approved.
 */
(function (window) {
  "use strict";

  var SOURCE_KEYS = [
    "pacificEducationActivityResponses",
    "pacificEducationHomeSubmissions",
    "pacificEducationOfflineProgressQueue",
    "pacificEducationRoleActivityEvidenceV1",
    "pacificEducationStudentDailyActivityProgressV1",
    "pacificEducationTermBaselineAssessments",
    "pacificEducationAssessments",
    "pacificEducationBlindAttemptAuditV1"
  ];
  var started = null;
  var lastResult = null;

  function fail(code, message) {
    var error = new Error(message);
    error.code = code;
    return error;
  }

  function sha256(value) {
    if (!window.crypto || !window.crypto.subtle) {
      return Promise.reject(fail("CRYPTO_UNAVAILABLE", "Evidence migration requires SHA-256 support."));
    }
    return window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)).then(function (hash) {
      return Array.prototype.map.call(new Uint8Array(hash), function (byte) {
        return byte.toString(16).padStart(2, "0");
      }).join("");
    });
  }

  function mediaManifest(value) {
    var comma = value.indexOf(",");
    var header = comma >= 0 ? value.slice(0, comma) : "";
    return {
      __paceduDeferredMedia: true,
      mimeType: (header.match(/^data:([^;]+)/i) || [])[1] || "application/octet-stream",
      byteLength: comma >= 0 ? Math.floor((value.length - comma - 1) * 3 / 4) : value.length,
    };
  }

  function sanitize(value, path, deferred) {
    if (typeof value === "string" && /^data:(?:image|audio|video)\//i.test(value)) {
      var manifest = mediaManifest(value);
      deferred.push({ path: path, mimeType: manifest.mimeType, byteLength: manifest.byteLength, value: value });
      return { __paceduDeferredMedia: true, mimeType: manifest.mimeType, byteLength: manifest.byteLength };
    }
    if (Array.isArray(value)) {
      return value.map(function (item, index) { return sanitize(item, path + "[" + index + "]", deferred); });
    }
    if (value && typeof value === "object") {
      var result = {};
      Object.keys(value).forEach(function (key) {
        result[key] = sanitize(value[key], path ? path + "." + key : key, deferred);
      });
      return result;
    }
    return value;
  }

  function normalize(raw) {
    var parsed;
    try { parsed = JSON.parse(raw); }
    catch (_) { throw fail("MALFORMED_SOURCE", "Legacy evidence is not valid JSON."); }
    var records;
    if (Array.isArray(parsed)) {
      if (parsed.some(function (item) { return !item || typeof item !== "object" || Array.isArray(item); })) {
        throw fail("INVALID_SOURCE_SHAPE", "Legacy evidence arrays must contain only record objects.");
      }
      records = parsed;
    } else if (parsed && typeof parsed === "object") {
      var keys = Object.keys(parsed);
      if (keys.some(function (key) { return !parsed[key] || typeof parsed[key] !== "object" || Array.isArray(parsed[key]); })) {
        throw fail("INVALID_SOURCE_SHAPE", "Legacy evidence object maps must contain only record objects.");
      }
      records = keys.map(function (key) { return parsed[key]; });
    } else {
      throw fail("INVALID_SOURCE_SHAPE", "Legacy evidence must be an array or object map of records.");
    }
    var deferredMedia = [];
    var normalized = records.map(function (record, index) {
      var media = [];
      var copy = sanitize(record, "records[" + index + "]", media);
      if (media.length) {
        copy.__paceduDeferredMedia = media.map(function (item) {
          return { path: item.path, mimeType: item.mimeType, byteLength: item.byteLength };
        });
      }
      return copy;
    });
    var snapshot = JSON.stringify(normalized);
    var maxBytes = window.PacificEducationEvidenceStore.constants.MAX_RECORD_BYTES;
    var tooLarge = normalized.findIndex(function (record) {
      return new TextEncoder().encode(JSON.stringify({
        recordId: "preflight",
        eventId: "preflight",
        recordType: "legacy-import",
        payload: { legacyRecord: record }
      })).byteLength > maxBytes;
    });
    if (tooLarge >= 0) throw fail("LEGACY_RECORD_TOO_LARGE", "Legacy record " + tooLarge + " exceeds the safe IndexedDB metadata limit; source remains unchanged.");
    return { records: normalized, snapshot: snapshot };
  }

  function runSource(key) {
    var raw;
    try { raw = window.localStorage.getItem(key); }
    catch (_) { return Promise.resolve({ sourceKey: key, status: "source_unreadable" }); }
    if (raw == null || raw === "") return Promise.resolve({ sourceKey: key, status: "empty" });

    var normalized;
    try { normalized = normalize(raw); }
    catch (error) {
      // Oversized but otherwise valid evidence is not malformed. Do not try to
      // quarantine a record that exceeds the same storage limit; leave its
      // exact legacy bytes untouched and report a clear blocked state.
      if (error && error.code === "LEGACY_RECORD_TOO_LARGE") {
        return Promise.resolve({ sourceKey: key, status: "blocked", reason: error.code });
      }
      var quarantineStore = null;
      return sha256(raw).then(function (fingerprint) {
        var id = "legacy-quarantine-" + fingerprint.slice(0, 32);
        quarantineStore = window.PacificEducationEvidenceStore.create();
        var migration = window.PacificEducationEvidenceMigration.create({ store: quarantineStore });
        return migration.quarantineMalformedSource(key, raw, error.code || "INVALID_SOURCE", id)
          .then(function (result) {
            return { sourceKey: key, status: result.status, reason: error.code || "INVALID_SOURCE" };
          })
          .catch(function (quarantineError) {
            return { sourceKey: key, status: "quarantine_refused", reason: quarantineError.code || "QUARANTINE_FAILED" };
          })
          .finally(function () {
            if (quarantineStore) quarantineStore.close();
          });
      }).catch(function (hashError) {
        if (quarantineStore) quarantineStore.close();
        return { sourceKey: key, status: "blocked", reason: hashError.code || "QUARANTINE_HASH_FAILED" };
      });
    }

    var migrationStore = null;
    return sha256(raw).then(function (fingerprint) {
      var runId = "legacy-" + key.replace(/[^a-zA-Z0-9_-]/g, "-") + "-" + fingerprint.slice(0, 20);
      migrationStore = window.PacificEducationEvidenceStore.create();
      var migration = window.PacificEducationEvidenceMigration.create({ store: migrationStore, batchSize: 25 });
      return Promise.resolve().then(function () {
        return migration.getRun(runId);
      }).then(function (existing) {
        var prepared = existing ? Promise.resolve(existing) : migration.prepareMigration({
          runId: runId,
          sourceKey: key,
          rawPayload: raw
        }).then(function () { return migration.getRun(runId); });
        return prepared.then(function (run) {
          if (run.status === "verified") {
            return { sourceKey: key, status: "already_verified", importedCount: run.importedCount, runId: runId };
          }
          function next() {
            var currentRaw;
            try { currentRaw = window.localStorage.getItem(key); }
            catch (_) { throw fail("LEGACY_SOURCE_UNREADABLE", "Legacy source became unreadable during migration."); }
            if (currentRaw !== raw) throw fail("MIGRATION_SOURCE_CHANGED", "Legacy source changed during migration; original source was preserved.");
            return migration.resumeMigration(runId, raw).then(function (step) {
              if (step.status === "imported") return migration.verifyMigration(runId, raw);
              return next();
            });
          }
          return next().then(function (verified) {
            return { sourceKey: key, status: verified.status, importedCount: verified.importedCount, runId: runId };
          });
        });
      }).catch(function (error) {
        return { sourceKey: key, status: "blocked", reason: error.code || "MIGRATION_FAILED", diagnostic: error.message || String(error) };
      }).finally(function () {
        if (migrationStore) migrationStore.close();
      });
    }).catch(function (error) {
      if (migrationStore) migrationStore.close();
      return { sourceKey: key, status: "blocked", reason: error.code || "MIGRATION_FAILED", diagnostic: error.message || String(error) };
    });
  }

  function start() {
    if (started) return started;
    if (!window.PacificEducationEvidenceStore || !window.PacificEducationEvidenceMigration) {
      return Promise.resolve({ status: "unavailable", reason: "EVIDENCE_MODULES_NOT_LOADED" });
    }
    started = SOURCE_KEYS.reduce(function (chain, key) {
      return chain.then(function (results) {
        return runSource(key).then(function (result) {
          results.push(result);
          return results;
        });
      });
    }, Promise.resolve([])).then(function (sources) {
      // Only verified or empty sources permit a ready migration state.
      var unsuccessful = sources.filter(function (source) {
        return ["verified", "already_verified", "empty"].indexOf(source.status) === -1;
      });
      lastResult = {
        status: unsuccessful.length ? "blocked" : "completed",
        ready: unsuccessful.length === 0,
        sources: sources,
        blockedSources: unsuccessful.map(function (source) { return source.sourceKey; }),
        sourceDataDeleted: false,
        legacyMediaDeleted: false
      };
      // Keep successful readiness memoized, but allow an explicit retry after a
      // blocked migration (for example, temporary storage/IndexedDB unavailability).
      // The in-flight promise remains shared, so concurrent callers cannot start
      // duplicate migration workers.
      if (!lastResult.ready) started = null;
      try {
        document.dispatchEvent(new CustomEvent("pacificEducationEvidenceMigrationComplete", { detail: lastResult }));
      } catch (_) {}
      return lastResult;
    }).catch(function (error) {
      lastResult = { status: "failed", ready: false, reason: error.code || "MIGRATION_FAILED" };
      started = null;
      return lastResult;
    });
    return started;
  }

  window.PacificEducationEvidenceRuntime = Object.freeze({
    version: "1.0.0",
    start: start,
    status: function () { return lastResult || { status: started ? "running" : "not_started" }; },
    sourceKeys: SOURCE_KEYS.slice()
  });

  // Tests can seed isolated legacy snapshots before explicitly starting migration.
  // Normal pilot startup remains automatic unless this test-only guard is set.
  if (!window.__PACEDU_DISABLE_EVIDENCE_AUTOSTART__) {
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  }
})(window);
