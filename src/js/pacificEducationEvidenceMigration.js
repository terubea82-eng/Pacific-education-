(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacificEducationEvidenceMigration = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  async function digest(value) {
    if (!globalThis.crypto || !crypto.subtle) throw fail("CRYPTO_UNAVAILABLE", "SHA-256 is required for migration integrity.");
    const bytes = new TextEncoder().encode(value);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function decodeDataUrl(value) {
    const match = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/i.exec(value);
    if (!match) throw fail("INVALID_LEGACY_MEDIA", "Legacy media data URL is malformed.");
    const mimeType = match[1] || "application/octet-stream";
    let bytes;
    try {
      if (match[2]) {
        const binary = atob(match[3]);
        bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      } else {
        bytes = new TextEncoder().encode(decodeURIComponent(match[3]));
      }
    } catch (_) {
      throw fail("INVALID_LEGACY_MEDIA", "Legacy media data URL could not be decoded.");
    }
    return { mimeType, blob: new Blob([bytes], { type: mimeType }) };
  }

  function sanitizeLegacyRecord(value, path, media) {
    if (typeof value === "string" && /^data:(?:image|audio|video)\//i.test(value)) {
      const decoded = decodeDataUrl(value);
      const mediaType = decoded.mimeType.split("/")[0];
      if (!["image", "audio", "video"].includes(mediaType)) {
        throw fail("INVALID_LEGACY_MEDIA", "Legacy media type is not supported.");
      }
      media.push({
        path,
        mediaType,
        mimeType: decoded.mimeType,
        blob: decoded.blob
      });
      return {
        __paceduDeferredMedia: true,
        mimeType: decoded.mimeType,
        byteLength: decoded.blob.size
      };
    }
    if (Array.isArray(value)) {
      return value.map((item, index) => sanitizeLegacyRecord(item, path + "[" + index + "]", media));
    }
    if (value && typeof value === "object") {
      const result = {};
      Object.keys(value).forEach(key => {
        result[key] = sanitizeLegacyRecord(value[key], path ? path + "." + key : key, media);
      });
      return result;
    }
    return value;
  }

  function stableSerialize(value) {
    if (Array.isArray(value)) return "[" + value.map(stableSerialize).join(",") + "]";
    if (value && typeof value === "object") {
      return "{" + Object.keys(value).sort().map(key => JSON.stringify(key) + ":" + stableSerialize(value[key])).join(",") + "}";
    }
    return JSON.stringify(value);
  }

  function requestValue(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || fail("MIGRATION_READ_FAILED", "Migration database read failed."));
    });
  }

  function transactionDone(tx, work) {
    return new Promise((resolve, reject) => {
      let value;
      let error = null;
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(error || tx.error || fail("MIGRATION_TRANSACTION_ABORTED", "Migration checkpoint transaction aborted."));
      tx.onerror = () => { error = error || tx.error; };
      try {
        work(result => { value = result; }, reason => {
          error = reason;
          try { tx.abort(); } catch (_) {}
        });
      } catch (reason) {
        error = reason;
        try { tx.abort(); } catch (_) {}
      }
    });
  }

  function create(options) {
    const settings = options || {};
    const store = settings.store;
    const indexedDBImpl = settings.indexedDB;
    const batchSize = settings.batchSize || 25;
    if (!store || typeof store.appendEvidence !== "function" ||
        typeof store.quarantineLegacySource !== "function" ||
        typeof store.getEvidence !== "function" ||
        typeof store.getEvidenceMedia !== "function" ||
        typeof store.openDatabase !== "function") {
      throw fail("INVALID_STORE", "A compatible isolated evidence store is required.");
    }
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 100) {
      throw fail("INVALID_BATCH_SIZE", "Migration batchSize must be between 1 and 100.");
    }

    async function database() {
      return store.openDatabase(indexedDBImpl);
    }

    async function parseSource(sourceKey, rawPayload) {
      if (typeof sourceKey !== "string" || !sourceKey.trim() || typeof rawPayload !== "string") {
        throw fail("INVALID_SOURCE", "A source key and its original raw string are required.");
      }
      const fingerprint = await digest(rawPayload);
      let parsed;
      try { parsed = JSON.parse(rawPayload); }
      catch (_) { throw fail("MALFORMED_SOURCE", "Legacy source is not valid JSON."); }
      let records;
      let recordIds;
      if (Array.isArray(parsed)) {
        if (parsed.some(item => !item || typeof item !== "object" || Array.isArray(item))) {
          throw fail("INVALID_SOURCE_SHAPE", "Legacy source array must contain only record objects; no records were imported.");
        }
        records = parsed;
        recordIds = parsed.map((_, index) => String(index));
      } else if (parsed && typeof parsed === "object") {
        const keys = Object.keys(parsed);
        if (keys.some(key => !parsed[key] || typeof parsed[key] !== "object" || Array.isArray(parsed[key]))) {
          throw fail("INVALID_SOURCE_SHAPE", "Legacy object-map source must contain only record objects; no records were imported.");
        }
        records = keys.map(key => parsed[key]);
        recordIds = keys;
      } else {
        throw fail("INVALID_SOURCE_SHAPE", "Legacy source must be an array or object map of records; no records were imported.");
      }
      return { sourceKey, rawPayload, fingerprint, byteLength: new TextEncoder().encode(rawPayload).byteLength, records, recordIds };
    }

    async function prepareMigration(input) {
      if (!input || typeof input.runId !== "string" || !input.runId.trim()) {
        throw fail("INVALID_RUN_ID", "A stable runId is required.");
      }
      const source = await parseSource(input.sourceKey, input.rawPayload);
      const sourceToken = await digest(source.sourceKey + "\u0000" + source.fingerprint);
      const now = new Date().toISOString();
      const run = {
        runId: input.runId,
        sourceKey: source.sourceKey,
        sourceFingerprint: source.fingerprint,
        sourceToken,
        sourceByteLength: source.byteLength,
        sourceRecordCount: source.records.length,
        importedCount: 0,
        skippedCount: 0,
        quarantinedCount: 0,
        cursor: 0,
        batchSize,
        status: "prepared",
        revision: 1,
        startedAt: now,
        updatedAt: now,
        completedAt: null
      };
      const db = await database();
      const tx = db.transaction("migrationRuns", "readwrite");
      return transactionDone(tx, (set, abort) => {
        tx.objectStore("migrationRuns").add(run);
        set({ status: "prepared", runId: run.runId, sourceRecordCount: run.sourceRecordCount, sourceFingerprint: run.sourceFingerprint });
      });
    }

    async function getRun(runId) {
      const db = await database();
      const tx = db.transaction("migrationRuns", "readonly");
      return requestValue(tx.objectStore("migrationRuns").get(runId));
    }

    async function saveCheckpoint(runId, expectedRevision, expectedCursor, patch) {
      const db = await database();
      const tx = db.transaction("migrationRuns", "readwrite");
      return transactionDone(tx, (set, abort) => {
        const runs = tx.objectStore("migrationRuns");
        const request = runs.get(runId);
        request.onsuccess = () => {
          const current = request.result;
          if (!current) { abort(fail("MIGRATION_NOT_FOUND", "Migration run was not found.")); return; }
          if (current.revision !== expectedRevision || current.cursor !== expectedCursor) {
            abort(fail("MIGRATION_CONFLICT", "Another migration worker advanced this checkpoint; reload the run."));
            return;
          }
          const next = Object.assign({}, current, patch, {
            revision: current.revision + 1,
            updatedAt: new Date().toISOString()
          });
          runs.put(next);
          set(next);
        };
        request.onerror = () => abort(request.error || fail("MIGRATION_READ_FAILED", "Could not read migration checkpoint."));
      });
    }

    async function resumeMigration(runId, rawPayload) {
      const run = await getRun(runId);
      if (!run) throw fail("MIGRATION_NOT_FOUND", "Migration run was not found.");
      if (run.status === "verified") return { status: "verified", runId, cursor: run.cursor, importedCount: run.importedCount };
      if (run.status === "blocked" || run.status === "source_changed") {
        throw fail("MIGRATION_BLOCKED", "This migration is blocked; create a new run from a reviewed source snapshot.");
      }
      const source = await parseSource(run.sourceKey, rawPayload);
      if (source.fingerprint !== run.sourceFingerprint || source.byteLength !== run.sourceByteLength ||
          source.records.length !== run.sourceRecordCount) {
        await saveCheckpoint(runId, run.revision, run.cursor, { status: "source_changed" });
        throw fail("MIGRATION_SOURCE_CHANGED", "Legacy source changed after preparation; the source was preserved and migration is blocked.");
      }
      const end = Math.min(run.cursor + run.batchSize, source.records.length);
      // Validate and decode every record in the batch before writing any of them.
      // A corrupt attachment later in the batch must not leave earlier records
      // committed without a matching migration checkpoint.
      const preparedRecords = [];
      for (let index = run.cursor; index < end; index += 1) {
        const legacy = source.records[index];
        const recordId = "legacy-" + run.sourceToken.slice(0, 32) + "-" + index;
        const eventId = "legacy-event-" + run.sourceToken.slice(32, 56) + "-" + index;
        const media = [];
        const sanitizedLegacy = sanitizeLegacyRecord(legacy, "records[" + index + "]", media);
        if (media.length) {
          sanitizedLegacy.__paceduDeferredMedia = media.map(item => ({
            path: item.path,
            mimeType: item.mimeType,
            byteLength: item.blob.size
          }));
        }
        const mediaRows = await Promise.all(media.map(async item => ({
          mediaId: "legacy-media-" + run.sourceToken.slice(0, 24) + "-" + index + "-" + (await digest(item.path)).slice(0, 16),
          mediaType: item.mediaType,
          mimeType: item.mimeType,
          blob: item.blob
        })));
        preparedRecords.push({
          record: {
            recordId,
            eventId,
            recordType: "legacy-import",
            sourceFeature: "legacy-migration",
            legacySourceKey: run.sourceKey,
            legacySourceRecordId: source.recordIds[index],
            schemaVersion: 1,
            createdAt: run.startedAt,
            payload: { legacyRecord: sanitizedLegacy, identityVerification: "unverified" },
            provenance: { sourceKey: run.sourceKey, sourceFingerprint: run.sourceFingerprint, sourceIndex: index }
          },
          mediaRows
        });
      }
      for (const prepared of preparedRecords) {
        // A source snapshot can be imported by the runtime bootstrap and later
        // resumed by an independently named recovery run. The event identity
        // is source-derived, while createdAt is run metadata; retain the first
        // committed timestamp when the immutable source evidence matches.
        const existing = await store.getEvidence(prepared.record.recordId);
        if (existing) {
          const expected = prepared.record;
          const matches = existing.recordId === expected.recordId &&
            existing.eventId === expected.eventId &&
            existing.recordType === expected.recordType &&
            existing.sourceFeature === expected.sourceFeature &&
            existing.legacySourceKey === expected.legacySourceKey &&
            existing.legacySourceRecordId === expected.legacySourceRecordId &&
            stableSerialize(existing.payload) === stableSerialize(expected.payload) &&
            stableSerialize(existing.provenance) === stableSerialize(expected.provenance);
          if (!matches) {
            throw fail("MIGRATION_RECORD_COLLISION", "An existing record at this source position does not match the prepared legacy evidence; migration is blocked.");
          }
          // Preserve the timestamp already committed for this source identity.
          // appendEvidence still performs strict record, media-manifest and
          // checksum validation before accepting the retry.
          prepared.record.createdAt = existing.createdAt;
        }
        await store.appendEvidence(prepared.record, prepared.mediaRows);
      }
      const next = await saveCheckpoint(runId, run.revision, run.cursor, {
        cursor: end,
        importedCount: end,
        status: end === source.records.length ? "imported" : "in_progress",
        completedAt: end === source.records.length ? new Date().toISOString() : null
      });
      return { status: next.status, runId, cursor: next.cursor, sourceRecordCount: next.sourceRecordCount, importedCount: next.importedCount };
    }

    async function verifyMigration(runId, rawPayload) {
      const run = await getRun(runId);
      if (!run) throw fail("MIGRATION_NOT_FOUND", "Migration run was not found.");
      const source = await parseSource(run.sourceKey, rawPayload);
      if (source.fingerprint !== run.sourceFingerprint || source.byteLength !== run.sourceByteLength ||
          source.records.length !== run.sourceRecordCount) {
        throw fail("MIGRATION_SOURCE_CHANGED", "Source fingerprint or record count no longer matches the prepared snapshot.");
      }
      if (run.cursor !== run.sourceRecordCount || run.importedCount !== run.sourceRecordCount ||
          !["imported", "verified"].includes(run.status)) {
        throw fail("MIGRATION_INCOMPLETE", "All source records must be checkpointed before verification.");
      }
      for (let index = 0; index < run.sourceRecordCount; index += 1) {
        const recordId = "legacy-" + run.sourceToken.slice(0, 32) + "-" + index;
        const saved = await store.getEvidence(recordId);
        if (!saved || saved.provenance?.sourceFingerprint !== run.sourceFingerprint ||
            saved.provenance?.sourceIndex !== index) {
          throw fail("MIGRATION_INTEGRITY_FAILED", "An imported record is missing or does not match its source position.");
        }

        // Verify every migrated attachment, not just its metadata pointer.
        // getEvidenceMedia validates the committed SHA-256 checksum and byte
        // length; comparing against the source snapshot also detects a validly
        // checksummed but wrong attachment being linked to this record.
        const expectedMedia = [];
        sanitizeLegacyRecord(source.records[index], "records[" + index + "]", expectedMedia);
        const expectedIds = await Promise.all(expectedMedia.map(async item =>
          "legacy-media-" + run.sourceToken.slice(0, 24) + "-" + index + "-" +
          (await digest(item.path)).slice(0, 16)
        ));
        const savedIds = Array.isArray(saved.mediaIds) ? saved.mediaIds : [];
        if (savedIds.length !== expectedMedia.length ||
            savedIds.some((id, mediaIndex) => id !== expectedIds[mediaIndex])) {
          throw fail("MIGRATION_MEDIA_MANIFEST_FAILED", "An imported record's media manifest does not match its legacy source.");
        }
        for (let mediaIndex = 0; mediaIndex < expectedMedia.length; mediaIndex += 1) {
          const expected = expectedMedia[mediaIndex];
          const stored = await store.getEvidenceMedia(savedIds[mediaIndex]);
          if (!stored || stored.recordId !== recordId ||
              stored.mediaType !== expected.mimeType.split("/")[0] ||
              stored.mimeType !== expected.mimeType ||
              stored.byteLength !== expected.blob.size) {
            throw fail("MIGRATION_MEDIA_INTEGRITY_FAILED", "A migrated attachment is missing or its metadata does not match the legacy source.");
          }
          const expectedBytes = new Uint8Array(await expected.blob.arrayBuffer());
          const storedBytes = new Uint8Array(await stored.blob.arrayBuffer());
          if (expectedBytes.length !== storedBytes.length ||
              expectedBytes.some((byte, byteIndex) => byte !== storedBytes[byteIndex])) {
            throw fail("MIGRATION_MEDIA_INTEGRITY_FAILED", "A migrated attachment's bytes do not match the legacy source snapshot.");
          }
        }
      }
      const verified = await saveCheckpoint(runId, run.revision, run.cursor, {
        status: "verified",
        verifiedAt: new Date().toISOString()
      });
      return { status: verified.status, runId, importedCount: verified.importedCount, sourceFingerprint: verified.sourceFingerprint };
    }

    async function quarantineMalformedSource(sourceKey, rawPayload, reasonCode, quarantineId) {
      let parsed;
      try {
        if (typeof rawPayload !== "string") throw fail("INVALID_SOURCE", "Original raw source must be a string.");
        parsed = JSON.parse(rawPayload);
      } catch (error) {
        if (error && error.code === "INVALID_SOURCE") throw error;
        return store.quarantineLegacySource(sourceKey, rawPayload, reasonCode || "MALFORMED_JSON", quarantineId);
      }
      const isRecord = item => !!item && typeof item === "object" && !Array.isArray(item);
      const validArray = Array.isArray(parsed) && parsed.every(isRecord);
      const validObjectMap = !!parsed && typeof parsed === "object" && !Array.isArray(parsed) &&
        Object.keys(parsed).every(key => isRecord(parsed[key]));
      const validShape = validArray || validObjectMap;
      if (!validShape) {
        return store.quarantineLegacySource(sourceKey, rawPayload, reasonCode || "INVALID_SOURCE_SHAPE", quarantineId);
      }
      throw fail("SOURCE_NOT_MALFORMED", "Valid JSON arrays of plain records must not be quarantined.");
    }

    return Object.freeze({ prepareMigration, getRun, resumeMigration, verifyMigration, quarantineMalformedSource });
  }

  return Object.freeze({ create });
});
