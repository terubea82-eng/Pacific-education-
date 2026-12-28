(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacificEducationEvidenceStore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const DB_NAME = "pacedu-evidence";
  const DB_VERSION = 2;
  const MAX_RECORD_BYTES = 128 * 1024;
  const MAX_QUARANTINE_BYTES = 1024 * 1024;

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function stable(value) {
    if (Array.isArray(value)) return value.map(stable);
    if (value && typeof value === "object" && !(value instanceof Blob)) {
      return Object.keys(value).sort().reduce((out, key) => {
        out[key] = stable(value[key]);
        return out;
      }, {});
    }
    return value;
  }

  function canonical(value) {
    return JSON.stringify(stable(value));
  }

  function byteLength(value) {
    return new TextEncoder().encode(canonical(value)).byteLength;
  }

  async function checksumBlob(blob) {
    const cryptoApi = typeof crypto !== "undefined" ? crypto : null;
    if (!cryptoApi || !cryptoApi.subtle || typeof blob.arrayBuffer !== "function") {
      throw fail("CRYPTO_UNAVAILABLE", "SHA-256 media verification is unavailable; media cannot be safely committed.");
    }
    const digest = await cryptoApi.subtle.digest("SHA-256", await blob.arrayBuffer());
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function validateRecord(record) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw fail("INVALID_RECORD", "Evidence record must be an object.");
    }
    if (typeof record.recordId !== "string" || !record.recordId.trim() ||
        typeof record.eventId !== "string" || !record.eventId.trim()) {
      throw fail("INVALID_ID", "Stable recordId and eventId are required.");
    }
    if (!record.recordType || typeof record.recordType !== "string") {
      throw fail("INVALID_RECORD_TYPE", "A recordType is required.");
    }
    if (byteLength(record) > MAX_RECORD_BYTES) {
      throw fail("RECORD_TOO_LARGE", "Evidence metadata exceeds the configured size limit.");
    }
  }

  function validateMedia(media, recordId) {
    if (!Array.isArray(media)) throw fail("INVALID_MEDIA", "Media must be an array.");
    const seen = new Set();
    media.forEach(item => {
      if (!item || typeof item.mediaId !== "string" || !item.mediaId.trim() ||
          !(item.blob instanceof Blob) || !item.mediaType) {
        throw fail("INVALID_MEDIA", "Each media item requires mediaId, mediaType and Blob data.");
      }
      if (item.recordId && item.recordId !== recordId) {
        throw fail("MEDIA_RECORD_MISMATCH", "Media belongs to a different evidence record.");
      }
      if (seen.has(item.mediaId)) throw fail("DUPLICATE_MEDIA_ID", "Duplicate mediaId in one append.");
      seen.add(item.mediaId);
    });
  }

  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || fail("REQUEST_FAILED", "IndexedDB request failed."));
    });
  }

  function openDatabase(indexedDBImpl, onVersionChange) {
    const idb = indexedDBImpl || (typeof indexedDB !== "undefined" ? indexedDB : null);
    if (!idb) return Promise.reject(fail("INDEXEDDB_UNAVAILABLE", "IndexedDB is unavailable."));
    return new Promise((resolve, reject) => {
      const request = idb.open(DB_NAME, DB_VERSION);
      let settled = false;
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("evidenceRecords")) {
          const records = db.createObjectStore("evidenceRecords", { keyPath: "recordId" });
          records.createIndex("eventId", "eventId", { unique: true });
          records.createIndex("createdAt", "createdAt", { unique: false });
        }
        if (!db.objectStoreNames.contains("evidenceMedia")) {
          const media = db.createObjectStore("evidenceMedia", { keyPath: "mediaId" });
          media.createIndex("recordId", "recordId", { unique: false });
          media.createIndex("mediaType", "mediaType", { unique: false });
        }
        if (!db.objectStoreNames.contains("evidenceQuarantine")) {
          const quarantine = db.createObjectStore("evidenceQuarantine", { keyPath: "quarantineId" });
          quarantine.createIndex("sourceKey", "sourceKey", { unique: false });
          quarantine.createIndex("capturedAt", "capturedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains("migrationRuns")) {
          db.createObjectStore("migrationRuns", { keyPath: "runId" });
        }
        if (!db.objectStoreNames.contains("storeMetadata")) {
          db.createObjectStore("storeMetadata", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("evidenceReviewEvents")) {
          const reviews = db.createObjectStore("evidenceReviewEvents", { keyPath: "reviewEventId" });
          reviews.createIndex("eventId", "eventId", { unique: true });
          reviews.createIndex("evidenceRecordId", "evidenceRecordId", { unique: false });
          reviews.createIndex("createdAt", "createdAt", { unique: false });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          try { if (typeof onVersionChange === "function") onVersionChange(db); }
          finally { db.close(); }
        };
        if (settled) {
          db.close();
          return;
        }
        settled = true;
        resolve(db);
      };
      request.onerror = () => {
        if (settled) return;
        settled = true;
        reject(request.error || fail("OPEN_FAILED", "Could not open evidence database."));
      };
      request.onblocked = () => {
        if (settled) return;
        settled = true;
        reject(fail("OPEN_BLOCKED", "Evidence database upgrade is blocked by another open tab."));
      };
    });
  }

  function transactionPromise(transaction, readWork) {
    return new Promise((resolve, reject) => {
      let value;
      let failure = null;
      transaction.oncomplete = () => resolve(value);
      transaction.onabort = () => reject(failure || transaction.error || fail("TRANSACTION_ABORTED", "Evidence transaction aborted."));
      transaction.onerror = () => {
        failure = failure || transaction.error || fail("TRANSACTION_FAILED", "Evidence transaction failed.");
      };
      try {
        readWork(result => { value = result; }, error => {
          failure = error;
          try { transaction.abort(); } catch (_) {}
        });
      } catch (error) {
        failure = error;
        try { transaction.abort(); } catch (_) {}
      }
    });
  }

  function create(options) {
    const settings = options || {};
    let dbPromise = null;
    let dbConnection = null;
    let connectionGeneration = 0;
    function database() {
      if (dbPromise) return dbPromise;
      const generation = connectionGeneration;
      let attempt;
      attempt = openDatabase(settings.indexedDB, function (db) {
        if (dbConnection === db) dbConnection = null;
        if (dbPromise === attempt) dbPromise = null;
      }).then(db => {
        if (generation !== connectionGeneration || dbPromise !== attempt) {
          db.close();
          throw fail("STORE_CLOSED", "Evidence store was closed while its database connection was opening.");
        }
        dbConnection = db;
        return db;
      }).catch(error => {
        if (dbPromise === attempt) dbPromise = null;
        throw error;
      });
      dbPromise = attempt;
      return attempt;
    }

    async function appendEvidence(record, media) {
      validateRecord(record);
      validateMedia(media || [], record.recordId);
      const mediaRows = await Promise.all((media || []).map(async item => ({
        mediaId: item.mediaId,
        recordId: record.recordId,
        mediaType: item.mediaType,
        blob: item.blob,
        mimeType: item.mimeType || item.blob.type || "application/octet-stream",
        byteLength: item.blob.size,
        checksum: await checksumBlob(item.blob),
        createdAt: item.createdAt || record.createdAt || new Date().toISOString()
      })));
      const row = Object.assign({}, record, {
        schemaVersion: 1,
        revision: 1,
        mediaIds: mediaRows.map(item => item.mediaId)
      });
      const db = await database();
      const tx = db.transaction(["evidenceRecords", "evidenceMedia"], "readwrite");
      return transactionPromise(tx, (setValue, abort) => {
        const records = tx.objectStore("evidenceRecords");
        const lookup = records.index("eventId").get(row.eventId);
        lookup.onsuccess = () => {
          const existing = lookup.result;
          if (existing) {
            const comparableExisting = Object.assign({}, existing);
            const comparableIncoming = Object.assign({}, row);
            delete comparableExisting.revision;
            delete comparableIncoming.revision;
            if (canonical(comparableExisting) !== canonical(comparableIncoming)) {
              abort(fail("EVENT_ID_COLLISION", "eventId already exists with different evidence."));
              return;
            }
            const existingIds = Array.isArray(existing.mediaIds) ? existing.mediaIds : [];
            if (existingIds.length !== mediaRows.length || existingIds.some((id, index) => id !== mediaRows[index].mediaId)) {
              abort(fail("EVENT_ID_COLLISION", "eventId retry contains a different media manifest."));
              return;
            }
            if (!mediaRows.length) {
              setValue({ status: "already_committed", recordId: row.recordId, revision: existing.revision });
              return;
            }
            let remaining = mediaRows.length;
            let mismatch = null;
            mediaRows.forEach((incoming, index) => {
              const mediaRequest = tx.objectStore("evidenceMedia").get(existingIds[index]);
              mediaRequest.onsuccess = () => {
                const stored = mediaRequest.result;
                if (!stored || !stored.checksum) mismatch = mismatch || fail("MEDIA_INTEGRITY_UNVERIFIABLE", "Stored media has no verified checksum; retry is refused.");
                else if (stored.recordId !== incoming.recordId || stored.mediaType !== incoming.mediaType || stored.mimeType !== incoming.mimeType || stored.byteLength !== incoming.byteLength || stored.checksum !== incoming.checksum) mismatch = mismatch || fail("EVENT_ID_COLLISION", "eventId retry media content does not match the committed media.");
                remaining -= 1;
                if (remaining === 0) {
                  if (mismatch) abort(mismatch);
                  else setValue({ status: "already_committed", recordId: row.recordId, revision: existing.revision });
                }
              };
              mediaRequest.onerror = () => abort(mediaRequest.error || fail("MEDIA_READ_FAILED", "Could not verify committed media."));
            });
            return;
          }
          records.add(row);
          const mediaStore = tx.objectStore("evidenceMedia");
          mediaRows.forEach(item => mediaStore.add(item));
          setValue({ status: "committed", recordId: row.recordId, revision: row.revision });
        };
        lookup.onerror = () => abort(lookup.error || fail("LOOKUP_FAILED", "Could not check event identity."));
      });
    }

    async function appendReviewEvent(input) {
      if (!input || typeof input !== "object" || Array.isArray(input)) throw fail("INVALID_REVIEW_EVENT", "A teacher review event is required.");
      const required = ["reviewEventId", "eventId", "evidenceRecordId", "reviewerId", "classId", "createdAt"];
      if (required.some(key => typeof input[key] !== "string" || !input[key].trim())) throw fail("INVALID_REVIEW_EVENT", "Stable event IDs, evidence, reviewer, class and timestamp are required.");
      if (!Number.isInteger(input.expectedEvidenceRevision) || input.expectedEvidenceRevision < 1) throw fail("INVALID_REVIEW_REVISION", "The evidence revision being reviewed is required.");
      if (input.reviewerRole !== "teacher") throw fail("REVIEWER_NOT_TEACHER", "Only a teacher-context review event can be recorded.");
      if (!["approved", "returned", "commented", "marked"].includes(input.action)) throw fail("INVALID_REVIEW_ACTION", "The teacher review action is not supported.");
      if (input.comment != null && typeof input.comment !== "string") throw fail("INVALID_REVIEW_COMMENT", "Teacher comments must be text.");
      if (input.score != null && (typeof input.score !== "number" || !Number.isFinite(input.score) || input.score < 0)) throw fail("INVALID_REVIEW_SCORE", "Teacher score must be a non-negative finite number.");
      const row = { reviewEventId: input.reviewEventId, eventId: input.eventId, evidenceRecordId: input.evidenceRecordId, expectedEvidenceRevision: input.expectedEvidenceRevision, action: input.action, reviewerId: input.reviewerId, reviewerRole: "teacher", reviewerAuthorizationLevel: "prototype-context-only", classId: input.classId, comment: input.comment || "", score: input.score == null ? null : input.score, createdAt: input.createdAt };
      if (byteLength(row) > MAX_RECORD_BYTES) throw fail("REVIEW_EVENT_TOO_LARGE", "Teacher review event exceeds the safe metadata limit.");
      const db = await database();
      const tx = db.transaction(["evidenceRecords", "evidenceReviewEvents"], "readwrite");
      return transactionPromise(tx, (setValue, abort) => {
        const reviews = tx.objectStore("evidenceReviewEvents");
        const existingRequest = reviews.index("eventId").get(row.eventId);
        existingRequest.onsuccess = () => {
          const existingEvent = existingRequest.result;
          if (existingEvent) {
            if (canonical(existingEvent) !== canonical(row)) { abort(fail("REVIEW_EVENT_ID_COLLISION", "Review event ID already exists with different content.")); return; }
            setValue({ status: "already_committed", reviewEventId: row.reviewEventId }); return;
          }
          const evidenceRequest = tx.objectStore("evidenceRecords").get(row.evidenceRecordId);
          evidenceRequest.onsuccess = () => {
            const evidence = evidenceRequest.result;
            if (!evidence) { abort(fail("EVIDENCE_NOT_FOUND", "The evidence being reviewed does not exist in the canonical store.")); return; }
            if (evidence.revision !== row.expectedEvidenceRevision) { abort(fail("REVIEW_REVISION_CONFLICT", "Evidence changed before review. Reload it before recording a decision.")); return; }
            if (String(evidence.classId || "") !== row.classId) { abort(fail("REVIEW_CLASS_MISMATCH", "Teacher review class does not match the evidence class.")); return; }
            // Serialize competing decisions against one evidence revision. The
            // append-only review event and revision advance share this transaction,
            // so only one writer can commit against a given revision.
            const nextEvidence = Object.assign({}, evidence, {
              revision: evidence.revision + 1,
              updatedAt: row.createdAt
            });
            try { validateRecord(nextEvidence); } catch (error) { abort(error); return; }
            tx.objectStore("evidenceRecords").put(nextEvidence);
            reviews.add(row);
            setValue({ status: "committed", reviewEventId: row.reviewEventId, evidenceRecordId: row.evidenceRecordId, evidenceRevision: nextEvidence.revision });
          };
          evidenceRequest.onerror = () => abort(evidenceRequest.error || fail("EVIDENCE_READ_FAILED", "Could not verify evidence before recording the review."));
        };
        existingRequest.onerror = () => abort(existingRequest.error || fail("REVIEW_LOOKUP_FAILED", "Could not check review event identity."));
      });
    }

    async function appendEvidenceMedia(recordId, expectedRevision, media) {
      if (typeof recordId !== "string" || !recordId.trim() ||
          !Number.isInteger(expectedRevision) || expectedRevision < 1) {
        throw fail("INVALID_MEDIA_UPDATE", "recordId and expectedRevision are required.");
      }
      validateMedia(media, recordId);
      if (!media.length) throw fail("INVALID_MEDIA", "At least one media item is required.");
      const mediaRows = await Promise.all(media.map(async item => ({
        mediaId: item.mediaId,
        recordId,
        mediaType: item.mediaType,
        blob: item.blob,
        mimeType: item.mimeType || item.blob.type || "application/octet-stream",
        byteLength: item.blob.size,
        checksum: await checksumBlob(item.blob),
        createdAt: item.createdAt || new Date().toISOString()
      })));
      const db = await database();
      const tx = db.transaction(["evidenceRecords", "evidenceMedia"], "readwrite");
      return transactionPromise(tx, (setValue, abort) => {
        const records = tx.objectStore("evidenceRecords");
        const request = records.get(recordId);
        request.onsuccess = () => {
          const current = request.result;
          if (!current) { abort(fail("NOT_FOUND", "Evidence record was not found.")); return; }
          if (current.revision !== expectedRevision) {
            abort(fail("REVISION_CONFLICT", "Evidence changed in another session; reload before attaching media."));
            return;
          }
          const existingIds = Array.isArray(current.mediaIds) ? current.mediaIds : [];
          const incomingIds = mediaRows.map(item => item.mediaId);
          if (incomingIds.some(id => existingIds.includes(id))) {
            abort(fail("DUPLICATE_MEDIA_ID", "Media is already attached; reload the evidence record before retrying."));
            return;
          }
          const next = Object.assign({}, current, {
            mediaIds: existingIds.concat(incomingIds),
            revision: current.revision + 1,
            updatedAt: new Date().toISOString()
          });
          try { validateRecord(next); } catch (error) { abort(error); return; }
          const mediaStore = tx.objectStore("evidenceMedia");
          mediaRows.forEach(item => mediaStore.add(item));
          records.put(next);
          setValue({ status: "updated", recordId, revision: next.revision, mediaIds: next.mediaIds.slice() });
        };
        request.onerror = () => abort(request.error || fail("READ_FAILED", "Could not read evidence record before attaching media."));
      });
    }

    async function updateEvidence(recordId, expectedRevision, patch) {
      if (!recordId || !Number.isInteger(expectedRevision) || expectedRevision < 1 ||
          !patch || typeof patch !== "object" || Array.isArray(patch)) {
        throw fail("INVALID_UPDATE", "recordId, expectedRevision and a patch object are required.");
      }
      const immutableFields = [
        "recordId", "eventId", "revision", "recordType", "payload",
        "provenance", "createdAt", "mediaIds", "schemaVersion",
        "sourceFeature", "legacySourceKey", "legacySourceRecordId"
      ];
      if (immutableFields.some(field => Object.prototype.hasOwnProperty.call(patch, field))) {
        throw fail("IMMUTABLE_FIELD", "Original evidence content, provenance, identity and media manifest cannot be overwritten; append a separate review event.");
      }
      const db = await database();
      const tx = db.transaction("evidenceRecords", "readwrite");
      return transactionPromise(tx, (setValue, abort) => {
        const store = tx.objectStore("evidenceRecords");
        const request = store.get(recordId);
        request.onsuccess = () => {
          const current = request.result;
          if (!current) { abort(fail("NOT_FOUND", "Evidence record was not found.")); return; }
          if (current.revision !== expectedRevision) {
            abort(fail("REVISION_CONFLICT", "Evidence changed in another session; reload before editing."));
            return;
          }
          const next = Object.assign({}, current, patch, {
            recordId: current.recordId,
            eventId: current.eventId,
            revision: current.revision + 1,
            updatedAt: new Date().toISOString()
          });
          try { validateRecord(next); } catch (error) { abort(error); return; }
          store.put(next);
          setValue({ status: "updated", recordId, revision: next.revision });
        };
        request.onerror = () => abort(request.error || fail("READ_FAILED", "Could not read evidence record."));
      });
    }

    async function getEvidence(recordId) {
      const db = await database();
      const tx = db.transaction("evidenceRecords", "readonly");
      return requestResult(tx.objectStore("evidenceRecords").get(recordId));
    }

    async function listEvidence(options) {
      const settings = options || {};
      const limit = settings.limit == null ? 25 : settings.limit;
      if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw fail("INVALID_PAGE_SIZE", "Evidence page size must be between 1 and 100.");
      }
      if (settings.afterRecordId != null &&
          (typeof settings.afterRecordId !== "string" || !settings.afterRecordId.trim())) {
        throw fail("INVALID_CURSOR", "afterRecordId must be a non-empty record ID.");
      }
      const db = await database();
      const tx = db.transaction("evidenceRecords", "readonly");
      const store = tx.objectStore("evidenceRecords");
      const range = settings.afterRecordId && typeof IDBKeyRange !== "undefined"
        ? IDBKeyRange.lowerBound(settings.afterRecordId, true) : null;
      return new Promise((resolve, reject) => {
        const rows = [];
        let nextCursor = null;
        let hasMore = false;
        const request = store.openCursor(range);
        request.onerror = () => reject(request.error || fail("LIST_FAILED", "Could not list evidence records."));
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) {
            resolve({ records: rows, nextCursor, hasMore });
            return;
          }
          const record = cursor.value;
          const typeMatches = !settings.recordType || record.recordType === settings.recordType;
          const sourceMatches = !settings.sourceFeature || record.sourceFeature === settings.sourceFeature;
          if (typeMatches && sourceMatches) {
            if (rows.length === limit) {
              hasMore = true;
              resolve({ records: rows, nextCursor: rows[rows.length - 1].recordId, hasMore });
              return;
            }
            rows.push(record);
            nextCursor = record.recordId;
          }
          cursor.continue();
        };
      });
    }

    async function listReviewEvents(options) {
      const settings = options || {};
      const limit = settings.limit == null ? 25 : settings.limit;
      if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        throw fail("INVALID_PAGE_SIZE", "Review event page size must be between 1 and 100.");
      }
      const filters = ["afterReviewEventId", "evidenceRecordId", "reviewerId", "classId", "action"];
      filters.forEach(key => {
        if (settings[key] != null && (typeof settings[key] !== "string" || !settings[key].trim())) {
          throw fail("INVALID_REVIEW_FILTER", key + " must be a non-empty string.");
        }
      });
      const db = await database();
      const tx = db.transaction("evidenceReviewEvents", "readonly");
      const store = tx.objectStore("evidenceReviewEvents");
      const range = settings.afterReviewEventId && typeof IDBKeyRange !== "undefined"
        ? IDBKeyRange.lowerBound(settings.afterReviewEventId, true) : null;
      return new Promise((resolve, reject) => {
        const rows = [];
        const request = store.openCursor(range);
        request.onerror = () => reject(request.error || fail("REVIEW_LIST_FAILED", "Could not list teacher review events."));
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) {
            resolve({ events: rows, nextCursor: null, hasMore: false });
            return;
          }
          const event = cursor.value;
          const afterMatches = !settings.afterReviewEventId || typeof IDBKeyRange !== "undefined" ||
            String(event.reviewEventId) > settings.afterReviewEventId;
          const matches = afterMatches &&
            (!settings.evidenceRecordId || event.evidenceRecordId === settings.evidenceRecordId) &&
            (!settings.reviewerId || event.reviewerId === settings.reviewerId) &&
            (!settings.classId || event.classId === settings.classId) &&
            (!settings.action || event.action === settings.action);
          if (matches) {
            if (rows.length === limit) {
              resolve({ events: rows, nextCursor: rows[rows.length - 1].reviewEventId, hasMore: true });
              return;
            }
            rows.push(event);
          }
          cursor.continue();
        };
      });
    }

    async function getEvidenceMedia(mediaId) {
      const db = await database();
      const tx = db.transaction("evidenceMedia", "readonly");
      const stored = await requestResult(tx.objectStore("evidenceMedia").get(mediaId));
      if (!stored) return stored;
      if (!(stored.blob instanceof Blob) || !Number.isInteger(stored.byteLength) ||
          typeof stored.checksum !== "string" || !/^[a-f0-9]{64}$/.test(stored.checksum)) {
        throw fail("MEDIA_INTEGRITY_UNVERIFIABLE", "Stored media is missing its Blob, byte length or SHA-256 checksum.");
      }
      if (stored.blob.size !== stored.byteLength) {
        throw fail("MEDIA_INTEGRITY_FAILED", "Stored media byte length does not match its committed manifest.");
      }
      const actualChecksum = await checksumBlob(stored.blob);
      if (actualChecksum !== stored.checksum) {
        throw fail("MEDIA_INTEGRITY_FAILED", "Stored media SHA-256 checksum does not match its committed manifest.");
      }
      return stored;
    }

    async function quarantineLegacySource(sourceKey, rawPayload, reasonCode, quarantineId) {
      if (typeof sourceKey !== "string" || !sourceKey || typeof reasonCode !== "string" || !reasonCode) {
        throw fail("INVALID_QUARANTINE", "sourceKey and reasonCode are required.");
      }
      const raw = typeof rawPayload === "string" ? rawPayload : canonical(rawPayload);
      const size = new TextEncoder().encode(raw).byteLength;
      if (size > MAX_QUARANTINE_BYTES) {
        throw fail("QUARANTINE_TOO_LARGE", "Payload is too large to quarantine safely; export it before repair.");
      }
      const row = {
        quarantineId: quarantineId || "q-" + Date.now() + "-" + Math.random().toString(16).slice(2),
        sourceKey,
        rawPayload: raw,
        byteLength: size,
        reasonCode,
        capturedAt: new Date().toISOString(),
        recoveryStatus: "pending"
      };
      const db = await database();
      const tx = db.transaction("evidenceQuarantine", "readwrite");
      return transactionPromise(tx, (setValue, abort) => {
        const rows = tx.objectStore("evidenceQuarantine");
        const existingRequest = rows.get(row.quarantineId);
        existingRequest.onsuccess = () => {
          const existing = existingRequest.result;
          if (existing) {
            if (existing.sourceKey === row.sourceKey &&
                existing.rawPayload === row.rawPayload &&
                existing.reasonCode === row.reasonCode) {
              setValue({ status: "quarantined", quarantineId: row.quarantineId });
            } else {
              abort(fail("QUARANTINE_ID_CONFLICT", "An existing quarantine ID refers to different source bytes; no record was overwritten."));
            }
            return;
          }
          rows.add(row);
          setValue({ status: "quarantined", quarantineId: row.quarantineId });
        };
        existingRequest.onerror = () => abort(existingRequest.error || fail("QUARANTINE_READ_FAILED", "Could not verify an existing quarantine record."));
      });
    }

    function close() {
      connectionGeneration += 1;
      const pending = dbPromise;
      const connection = dbConnection;
      dbPromise = null;
      dbConnection = null;
      if (connection) {
        try { connection.close(); } catch (_) {}
      }
      if (pending) {
        pending.then(db => {
          if (db !== connection) {
            try { db.close(); } catch (_) {}
          }
        }).catch(() => {});
      }
    }

    return Object.freeze({ appendEvidence, appendReviewEvent, appendEvidenceMedia, updateEvidence, getEvidence, listEvidence, listReviewEvents, getEvidenceMedia, quarantineLegacySource, openDatabase: database, close });
  }

  return Object.freeze({ create, openDatabase, constants: Object.freeze({ DB_NAME, DB_VERSION, MAX_RECORD_BYTES, MAX_QUARANTINE_BYTES }) });
});
