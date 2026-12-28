const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";
const databaseName = "pacedu-evidence";

async function resetDatabase(page) {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(name => new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Evidence test database deletion blocked"));
  }), databaseName);
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
}

test("isolated evidence adapter atomically stores metadata and Blob media", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const saved = await store.appendEvidence({
      recordId: "record-atomic-1",
      eventId: "event-atomic-1",
      recordType: "camera-evidence",
      payload: { studentReference: "test-student" },
      createdAt: "2026-12-20T00:00:00.000Z"
    }, [{
      mediaId: "media-atomic-1",
      mediaType: "photo",
      blob: new Blob(["evidence-image-bytes"], { type: "image/jpeg" })
    }]);
    const record = await store.getEvidence("record-atomic-1");
    const media = await store.getEvidenceMedia("media-atomic-1");
    const mediaText = await media.blob.text();
    store.close();
    return { saved, recordRevision: record.revision, mediaRecordId: media.recordId, mediaText };
  });
  expect(result).toEqual({
    saved: { status: "committed", recordId: "record-atomic-1", revision: 1 },
    recordRevision: 1,
    mediaRecordId: "record-atomic-1",
    mediaText: "evidence-image-bytes"
  });
});

test("concurrent same-event retries are idempotent and changed payload collisions fail closed", async ({ page, context }) => {
  await resetDatabase(page);
  const second = await context.newPage();
  await second.goto(baseURL, { waitUntil: "domcontentloaded" });
  await second.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
  const result = await Promise.all([
    page.evaluate(async () => {
      const store = window.PacificEducationEvidenceStore.create();
      const result = await store.appendEvidence({
        recordId: "record-concurrent",
        eventId: "event-concurrent",
        recordType: "learner-response",
        payload: { answer: "A" }
      }, []);
      store.close();
      return result;
    }),
    second.evaluate(async () => {
      const store = window.PacificEducationEvidenceStore.create();
      const result = await store.appendEvidence({
        recordId: "record-concurrent",
        eventId: "event-concurrent",
        recordType: "learner-response",
        payload: { answer: "A" }
      }, []);
      store.close();
      return result;
    })
  ]);
  expect(result.map(item => item.status).sort()).toEqual(["already_committed", "committed"]);
  const collision = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    let code = null;
    try {
      await store.appendEvidence({
        recordId: "record-other",
        eventId: "event-concurrent",
        recordType: "learner-response",
        payload: { answer: "different" }
      }, []);
    } catch (error) { code = error.code; }
    store.close();
    return code;
  });
  expect(collision).toBe("EVENT_ID_COLLISION");
  await second.close();
});

test("revision-checked update rejects stale writers and preserves the latest record", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    await store.appendEvidence({
      recordId: "record-revision",
      eventId: "event-revision",
      recordType: "teacher-review",
      payload: { comment: "first" }
    }, []);
    const first = await store.updateEvidence("record-revision", 1, {
      reviewStatus: "teacher-approved",
      teacherReview: { comment: "approved" }
    });
    let staleCode = null;
    try {
      await store.updateEvidence("record-revision", 1, { reviewStatus: "stale overwrite" });
    } catch (error) { staleCode = error.code; }
    let immutableCode = null;
    try {
      await store.updateEvidence("record-revision", 2, { payload: { comment: "overwrite original" } });
    } catch (error) { immutableCode = error.code; }
    const current = await store.getEvidence("record-revision");
    store.close();
    return {
      first, staleCode, immutableCode, revision: current.revision,
      originalComment: current.payload.comment,
      reviewStatus: current.reviewStatus,
      teacherComment: current.teacherReview.comment
    };
  });
  expect(result).toEqual({
    first: { status: "updated", recordId: "record-revision", revision: 2 },
    staleCode: "REVISION_CONFLICT",
    immutableCode: "IMMUTABLE_FIELD",
    revision: 2,
    originalComment: "first",
    reviewStatus: "teacher-approved",
    teacherComment: "approved"
  });
});

test("malformed legacy payload is quarantined without modifying its source value", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const sourceValue = "{not valid json";
    localStorage.setItem("pacificEducationActivityResponses", sourceValue);
    const store = window.PacificEducationEvidenceStore.create();
    const saved = await store.quarantineLegacySource(
      "pacificEducationActivityResponses",
      sourceValue,
      "MALFORMED_JSON",
      "quarantine-malformed-1"
    );
    const db = await window.PacificEducationEvidenceStore.openDatabase();
    const tx = db.transaction("evidenceQuarantine", "readonly");
    const row = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceQuarantine").get("quarantine-malformed-1");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const stillPresent = localStorage.getItem("pacificEducationActivityResponses");
    db.close();
    store.close();
    return { saved, rawPayload: row.rawPayload, sourceUnchanged: stillPresent === sourceValue };
  });
  expect(result).toEqual({
    saved: { status: "quarantined", quarantineId: "quarantine-malformed-1" },
    rawPayload: "{not valid json",
    sourceUnchanged: true
  });
});

test("media retry verifies SHA-256 content and rejects altered bytes", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const record = {
      recordId: "record-media-integrity",
      eventId: "event-media-integrity",
      recordType: "camera-evidence",
      payload: { purpose: "retry-integrity" }
    };
    const first = await store.appendEvidence(record, [{
      mediaId: "media-integrity-1",
      mediaType: "photo",
      blob: new Blob(["original-photo-bytes"], { type: "image/jpeg" })
    }]);
    const identical = await store.appendEvidence(record, [{
      mediaId: "media-integrity-1",
      mediaType: "photo",
      blob: new Blob(["original-photo-bytes"], { type: "image/jpeg" })
    }]);
    let changedCode = null;
    try {
      await store.appendEvidence(record, [{
        mediaId: "media-integrity-1",
        mediaType: "photo",
        blob: new Blob(["altered-photo-bytes"], { type: "image/jpeg" })
      }]);
    } catch (error) { changedCode = error.code; }
    const saved = await store.getEvidenceMedia("media-integrity-1");
    const savedText = await saved.blob.text();
    store.close();
    return { firstStatus: first.status, identicalStatus: identical.status, changedCode, savedText, checksum: saved.checksum };
  });
  expect(result.firstStatus).toBe("committed");
  expect(result.identicalStatus).toBe("already_committed");
  expect(result.changedCode).toBe("EVENT_ID_COLLISION");
  expect(result.savedText).toBe("original-photo-bytes");
  expect(result.checksum).toMatch(/^[a-f0-9]{64}$/);
});


test("media-key conflict aborts the adapter transaction without leaving partial evidence", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    await store.appendEvidence({
      recordId: "record-existing-media",
      eventId: "event-existing-media",
      recordType: "camera-evidence",
      payload: { owner: "original" }
    }, [{
      mediaId: "media-conflict",
      mediaType: "photo",
      blob: new Blob(["original-media"], { type: "image/jpeg" })
    }]);

    let rejected = false;
    let errorName = null;
    try {
      await store.appendEvidence({
        recordId: "record-must-rollback",
        eventId: "event-must-rollback",
        recordType: "camera-evidence",
        payload: { owner: "conflicting" }
      }, [{
        mediaId: "media-conflict",
        mediaType: "photo",
        blob: new Blob(["conflicting-media"], { type: "image/jpeg" })
      }]);
    } catch (error) {
      rejected = true;
      errorName = error.name || error.code || "unknown";
    }

    const partialRecord = await store.getEvidence("record-must-rollback");
    const originalRecord = await store.getEvidence("record-existing-media");
    const originalMedia = await store.getEvidenceMedia("media-conflict");
    const originalMediaText = originalMedia ? await originalMedia.blob.text() : null;
    store.close();
    return {
      rejected,
      errorName,
      partialRecordAbsent: partialRecord === undefined,
      originalRecordPreserved: !!originalRecord && originalRecord.payload.owner === "original",
      originalMediaPreserved: !!originalMedia && originalMediaText === "original-media"
    };
  });

  expect(result.rejected).toBe(true);
  expect(result.partialRecordAbsent).toBe(true);
  expect(result.originalRecordPreserved).toBe(true);
  expect(result.originalMediaPreserved).toBe(true);
});


test("quota failure during media insertion aborts metadata and all media writes", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const prototype = IDBObjectStore.prototype;
    const originalAdd = prototype.add;
    let injected = false;
    prototype.add = function (value, ...args) {
      if (this.name === "evidenceMedia" && value && value.mediaId === "media-quota-failure") {
        injected = true;
        throw new DOMException("Injected storage quota exhaustion", "QuotaExceededError");
      }
      return originalAdd.call(this, value, ...args);
    };

    let rejected = false;
    let errorName = null;
    try {
      await store.appendEvidence({
        recordId: "record-quota-failure",
        eventId: "event-quota-failure",
        recordType: "camera-evidence",
        payload: { purpose: "quota-rollback" }
      }, [{
        mediaId: "media-quota-failure",
        mediaType: "photo",
        blob: new Blob(["quota-failure-media"], { type: "image/jpeg" })
      }]);
    } catch (error) {
      rejected = true;
      errorName = error.name || error.code || "unknown";
    } finally {
      prototype.add = originalAdd;
    }

    const record = await store.getEvidence("record-quota-failure");
    const media = await store.getEvidenceMedia("media-quota-failure");
    store.close();
    return {
      injected,
      rejected,
      errorName,
      recordAbsent: record === undefined,
      mediaAbsent: media === undefined
    };
  });

  expect(result.injected).toBe(true);
  expect(result.rejected).toBe(true);
  expect(result.recordAbsent).toBe(true);
  expect(result.mediaAbsent).toBe(true);
});


test("interrupted metadata-media transaction rolls back, reopens cleanly, and retries idempotently", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const prototype = IDBObjectStore.prototype;
    const originalAdd = prototype.add;
    let injected = false;
    prototype.add = function (value, ...args) {
      const request = originalAdd.call(this, value, ...args);
      if (this.name === "evidenceMedia" && value && value.mediaId === "media-interrupted-1" && !injected) {
        injected = true;
        this.transaction.abort();
      }
      return request;
    };

    let interruptedWriteRejected = false;
    try {
      await store.appendEvidence({
        recordId: "record-interrupted-1",
        eventId: "event-interrupted-1",
        recordType: "camera-evidence",
        payload: { purpose: "interrupted-transaction-recovery" }
      }, [{
        mediaId: "media-interrupted-1",
        mediaType: "photo",
        blob: new Blob(["recovery-photo-bytes"], { type: "image/jpeg" })
      }]);
    } catch (error) {
      interruptedWriteRejected = true;
    } finally {
      prototype.add = originalAdd;
    }

    store.close();
    const reopened = window.PacificEducationEvidenceStore.create();
    const afterAbortRecord = await reopened.getEvidence("record-interrupted-1");
    const afterAbortMedia = await reopened.getEvidenceMedia("media-interrupted-1");
    const retry = await reopened.appendEvidence({
      recordId: "record-interrupted-1",
      eventId: "event-interrupted-1",
      recordType: "camera-evidence",
      payload: { purpose: "interrupted-transaction-recovery" }
    }, [{
      mediaId: "media-interrupted-1",
      mediaType: "photo",
      blob: new Blob(["recovery-photo-bytes"], { type: "image/jpeg" })
    }]);
    const duplicateRetry = await reopened.appendEvidence({
      recordId: "record-interrupted-1",
      eventId: "event-interrupted-1",
      recordType: "camera-evidence",
      payload: { purpose: "interrupted-transaction-recovery" }
    }, [{
      mediaId: "media-interrupted-1",
      mediaType: "photo",
      blob: new Blob(["recovery-photo-bytes"], { type: "image/jpeg" })
    }]);
    const finalRecord = await reopened.getEvidence("record-interrupted-1");
    const finalMedia = await reopened.getEvidenceMedia("media-interrupted-1");
    const finalMediaText = await finalMedia.blob.text();
    const db = await window.PacificEducationEvidenceStore.openDatabase();
    const tx = db.transaction(["evidenceRecords", "evidenceMedia"], "readonly");
    const counts = await Promise.all(["evidenceRecords", "evidenceMedia"].map(name => new Promise((resolve, reject) => {
      const request = tx.objectStore(name).count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    })));
    db.close();
    reopened.close();
    return {
      injected,
      interruptedWriteRejected,
      rollbackComplete: afterAbortRecord === undefined && afterAbortMedia === undefined,
      retryStatus: retry.status,
      duplicateRetryStatus: duplicateRetry.status,
      finalRevision: finalRecord.revision,
      finalMediaText,
      recordCount: counts[0],
      mediaCount: counts[1]
    };
  });

  expect(result).toEqual({
    injected: true,
    interruptedWriteRejected: true,
    rollbackComplete: true,
    retryStatus: "committed",
    duplicateRetryStatus: "already_committed",
    finalRevision: 1,
    finalMediaText: "recovery-photo-bytes",
    recordCount: 1,
    mediaCount: 1
  });
});


test("oversized legacy quarantine refusal preserves the original source and creates no partial quarantine row", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const sourceValue = "x".repeat(window.PacificEducationEvidenceStore.constants.MAX_QUARANTINE_BYTES + 1);
    localStorage.setItem("pacificEducationActivityResponses", sourceValue);
    const store = window.PacificEducationEvidenceStore.create();
    let errorCode = null;
    try {
      await store.quarantineLegacySource(
        "pacificEducationActivityResponses",
        sourceValue,
        "OVERSIZED_LEGACY_PAYLOAD",
        "quarantine-oversized-1"
      );
    } catch (error) {
      errorCode = error.code;
    }
    const db = await window.PacificEducationEvidenceStore.openDatabase();
    const tx = db.transaction("evidenceQuarantine", "readonly");
    const count = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceQuarantine").count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const stillPresent = localStorage.getItem("pacificEducationActivityResponses");
    db.close();
    store.close();
    return {
      errorCode,
      sourceUnchanged: stillPresent === sourceValue,
      quarantineCount: count
    };
  });

  expect(result).toEqual({
    errorCode: "QUARANTINE_TOO_LARGE",
    sourceUnchanged: true,
    quarantineCount: 0
  });
});


test("resumable legacy migration commits bounded checkpoints and verifies every imported record", async ({ page }) => {
  await resetDatabase(page);
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });
  const result = await page.evaluate(async () => {
    const raw = JSON.stringify([{ answer: "A" }, { answer: "B" }, { answer: "C" }]);
    localStorage.setItem("pacificEducationActivityResponses", raw);
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store, batchSize: 2 });
    const prepared = await migration.prepareMigration({
      runId: "migration-bounded-1",
      sourceKey: "pacificEducationActivityResponses",
      rawPayload: raw
    });
    const first = await migration.resumeMigration("migration-bounded-1", raw);
    store.close();
    const reopenedStore = window.PacificEducationEvidenceStore.create();
    const resumed = window.PacificEducationEvidenceMigration.create({ store: reopenedStore, batchSize: 2 });
    const second = await resumed.resumeMigration("migration-bounded-1", raw);
    const verified = await resumed.verifyMigration("migration-bounded-1", raw);
    const run = await resumed.getRun("migration-bounded-1");
    const sourceUnchanged = localStorage.getItem("pacificEducationActivityResponses") === raw;
    reopenedStore.close();
    return { prepared: prepared.status, first, second, verified: verified.status, runStatus: run.status, cursor: run.cursor, importedCount: run.importedCount, sourceUnchanged };
  });
  expect(result.prepared).toBe("prepared");
  expect(result.first).toMatchObject({ status: "in_progress", cursor: 2, importedCount: 2 });
  expect(result.second).toMatchObject({ status: "imported", cursor: 3, importedCount: 3 });
  expect(result.verified).toBe("verified");
  expect(result.runStatus).toBe("verified");
  expect(result.cursor).toBe(3);
  expect(result.importedCount).toBe(3);
  expect(result.sourceUnchanged).toBe(true);
});

test("migration retries idempotently when a batch's records commit but its checkpoint transaction is interrupted", async ({ page }) => {
  await resetDatabase(page);
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });
  const result = await page.evaluate(async () => {
    const raw = JSON.stringify([{ answer: "recover-me" }]);
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store, batchSize: 1 });
    await migration.prepareMigration({ runId: "migration-interrupt-1", sourceKey: "legacy-test", rawPayload: raw });
    const prototype = IDBObjectStore.prototype;
    const originalPut = prototype.put;
    let interrupted = false;
    prototype.put = function (value, ...args) {
      const request = originalPut.call(this, value, ...args);
      if (this.name === "migrationRuns" && !interrupted) {
        interrupted = true;
        this.transaction.abort();
      }
      return request;
    };
    let failed = false;
    try { await migration.resumeMigration("migration-interrupt-1", raw); }
    catch (_) { failed = true; }
    finally { prototype.put = originalPut; }
    const before = await migration.getRun("migration-interrupt-1");
    const existing = await store.getEvidence("legacy-" + before.sourceToken.slice(0, 32) + "-0");
    const resumed = await migration.resumeMigration("migration-interrupt-1", raw);
    const verified = await migration.verifyMigration("migration-interrupt-1", raw);
    const run = await migration.getRun("migration-interrupt-1");
    store.close();
    return { interrupted, failed, checkpointBeforeRetry: before.cursor, recordCommittedBeforeRetry: !!existing, resumed: resumed.status, verified: verified.status, finalCursor: run.cursor };
  });
  expect(result).toEqual({
    interrupted: true,
    failed: true,
    checkpointBeforeRetry: 0,
    recordCommittedBeforeRetry: true,
    resumed: "imported",
    verified: "verified",
    finalCursor: 1
  });
});

test("migration blocks a changed legacy source without importing records or modifying the source", async ({ page }) => {
  await resetDatabase(page);
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });
  const result = await page.evaluate(async () => {
    const original = JSON.stringify([{ answer: "original" }]);
    const changed = JSON.stringify([{ answer: "changed" }]);
    localStorage.setItem("legacy-test", original);
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store, batchSize: 1 });
    await migration.prepareMigration({ runId: "migration-source-change-1", sourceKey: "legacy-test", rawPayload: original });
    let errorCode = null;
    try { await migration.resumeMigration("migration-source-change-1", changed); }
    catch (error) { errorCode = error.code; }
    const run = await migration.getRun("migration-source-change-1");
    const db = await store.openDatabase();
    const tx = db.transaction("evidenceRecords", "readonly");
    const count = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceRecords").count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    const sourceUnchanged = localStorage.getItem("legacy-test") === original;
    store.close();
    return { errorCode, status: run.status, cursor: run.cursor, count, sourceUnchanged };
  });
  expect(result).toEqual({
    errorCode: "MIGRATION_SOURCE_CHANGED",
    status: "source_changed",
    cursor: 0,
    count: 0,
    sourceUnchanged: true
  });
});


test("valid JSON with an invalid legacy record shape is quarantined without modifying its source", async ({ page }) => {
  await resetDatabase(page);
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });
  const result = await page.evaluate(async () => {
    const raw = JSON.stringify([{ answer: "valid" }, null]);
    localStorage.setItem("pacificEducationActivityResponses", raw);
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store });
    const saved = await migration.quarantineMalformedSource(
      "pacificEducationActivityResponses", raw, undefined, "quarantine-shape-1"
    );
    const db = await store.openDatabase();
    const tx = db.transaction("evidenceQuarantine", "readonly");
    const row = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceQuarantine").get("quarantine-shape-1");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const sourceUnchanged = localStorage.getItem("pacificEducationActivityResponses") === raw;
    db.close();
    store.close();
    return { saved, reasonCode: row.reasonCode, rawPayload: row.rawPayload, sourceUnchanged };
  });
  expect(result).toEqual({
    saved: { status: "quarantined", quarantineId: "quarantine-shape-1" },
    reasonCode: "INVALID_SOURCE_SHAPE",
    rawPayload: JSON.stringify([{ answer: "valid" }, null]),
    sourceUnchanged: true
  });
});

test("valid legacy JSON array of records is not incorrectly quarantined", async ({ page }) => {
  await resetDatabase(page);
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store });
    let errorCode = null;
    try {
      await migration.quarantineMalformedSource("legacy-valid", JSON.stringify([{ answer: "A" }]));
    } catch (error) { errorCode = error.code; }
    const db = await store.openDatabase();
    const tx = db.transaction("evidenceQuarantine", "readonly");
    const count = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceQuarantine").count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    store.close();
    return { errorCode, count };
  });
  expect(result).toEqual({ errorCode: "SOURCE_NOT_MALFORMED", count: 0 });
});


test("media reads verify the committed SHA-256 checksum and reject tampered bytes", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    await store.appendEvidence({
      recordId: "record-read-integrity",
      eventId: "event-read-integrity",
      recordType: "camera-evidence",
      payload: { purpose: "read-integrity" }
    }, [{
      mediaId: "media-read-integrity",
      mediaType: "photo",
      blob: new Blob(["original-evidence-bytes"], { type: "image/jpeg" })
    }]);

    const before = await store.getEvidenceMedia("media-read-integrity");
    const beforeText = await before.blob.text();
    const db = await window.PacificEducationEvidenceStore.openDatabase();
    const tx = db.transaction("evidenceMedia", "readwrite");
    const changed = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceMedia").get("media-read-integrity");
      request.onsuccess = () => {
        const row = request.result;
        row.blob = new Blob(["tampered-evidence-bytes"], { type: "image/jpeg" });
        row.byteLength = row.blob.size;
        const write = tx.objectStore("evidenceMedia").put(row);
        write.onsuccess = () => resolve(true);
        write.onerror = () => reject(write.error);
      };
      request.onerror = () => reject(request.error);
    });
    db.close();

    let readError = null;
    try {
      await store.getEvidenceMedia("media-read-integrity");
    } catch (error) { readError = error.code; }
    store.close();
    return { beforeText, changed, readError };
  });

  expect(result).toEqual({
    beforeText: "original-evidence-bytes",
    changed: true,
    readError: "MEDIA_INTEGRITY_FAILED"
  });
});

test("media reads fail closed when a legacy row has no checksum manifest", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const db = await window.PacificEducationEvidenceStore.openDatabase();
    const tx = db.transaction("evidenceMedia", "readwrite");
    await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceMedia").put({
        mediaId: "media-no-checksum",
        recordId: "record-legacy-media",
        mediaType: "photo",
        blob: new Blob(["unverified"], { type: "image/jpeg" }),
        byteLength: 10
      });
      request.onsuccess = resolve;
      request.onerror = () => reject(request.error);
    });
    db.close();
    let readError = null;
    try {
      await store.getEvidenceMedia("media-no-checksum");
    } catch (error) { readError = error.code; }
    store.close();
    return { readError };
  });

  expect(result.readError).toBe("MEDIA_INTEGRITY_UNVERIFIABLE");
});


test("valid legacy object-map records are not incorrectly quarantined", async ({ page }) => {
  await resetDatabase(page);
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });
  const result = await page.evaluate(async () => {
    const raw = JSON.stringify({
      "legacy-response-a": { answer: "A" },
      "legacy-response-b": { answer: "B" }
    });
    localStorage.setItem("legacy-object-map", raw);
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store, batchSize: 1 });
    let quarantineError = null;
    try {
      await migration.quarantineMalformedSource("legacy-object-map", raw, undefined, "quarantine-object-map-1");
    } catch (error) {
      quarantineError = error.code;
    }
    const prepared = await migration.prepareMigration({
      runId: "migration-object-map-1",
      sourceKey: "legacy-object-map",
      rawPayload: raw
    });
    const first = await migration.resumeMigration("migration-object-map-1", raw);
    const second = await migration.resumeMigration("migration-object-map-1", raw);
    const verified = await migration.verifyMigration("migration-object-map-1", raw);
    const run = await migration.getRun("migration-object-map-1");
    const db = await store.openDatabase();
    const tx = db.transaction("evidenceQuarantine", "readonly");
    const quarantineCount = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceQuarantine").count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    const sourceUnchanged = localStorage.getItem("legacy-object-map") === raw;
    store.close();
    return {
      quarantineError,
      prepared: prepared.status,
      first: first.status,
      second: second.status,
      verified: verified.status,
      cursor: run.cursor,
      importedCount: run.importedCount,
      quarantineCount,
      sourceUnchanged
    };
  });
  expect(result).toEqual({
    quarantineError: "SOURCE_NOT_MALFORMED",
    prepared: "prepared",
    first: "in_progress",
    second: "imported",
    verified: "verified",
    cursor: 2,
    importedCount: 2,
    quarantineCount: 0,
    sourceUnchanged: true
  });
});


test("competing teacher reviews cannot both commit against the same evidence revision", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    await store.appendEvidence({
      recordId: "record-review-race",
      eventId: "event-review-race",
      recordType: "learner-response",
      classId: "class-review-race",
      payload: { answer: "original" },
      createdAt: "2026-12-24T00:00:00.000Z"
    }, []);
    const base = {
      evidenceRecordId: "record-review-race",
      expectedEvidenceRevision: 1,
      reviewerRole: "teacher",
      reviewerId: "teacher-1",
      classId: "class-review-race",
      createdAt: "2026-12-24T00:01:00.000Z"
    };
    const attempts = await Promise.allSettled([
      store.appendReviewEvent(Object.assign({}, base, {
        reviewEventId: "review-race-a",
        eventId: "review-event-race-a",
        action: "approved"
      })),
      store.appendReviewEvent(Object.assign({}, base, {
        reviewEventId: "review-race-b",
        eventId: "review-event-race-b",
        action: "returned"
      }))
    ]);
    const evidence = await store.getEvidence("record-review-race");
    const reviews = await store.listReviewEvents({ evidenceRecordId: "record-review-race", limit: 10 });
    store.close();
    return {
      statuses: attempts.map(item => item.status === "fulfilled" ? item.value.status : item.reason.code).sort(),
      evidenceRevision: evidence.revision,
      reviewCount: reviews.events.length
    };
  });
  expect(result.statuses).toEqual(["REVIEW_REVISION_CONFLICT", "committed"]);
  expect(result.evidenceRevision).toBe(2);
  expect(result.reviewCount).toBe(1);
});


test("failed database open clears the cached attempt and allows a same-store retry", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    let openCalls = 0;
    const wrappedIndexedDB = {
      open(name, version) {
        openCalls += 1;
        if (openCalls === 1) {
          const request = {};
          setTimeout(() => {
            request.error = new DOMException("Injected first-open failure", "UnknownError");
            if (request.onerror) request.onerror();
          }, 0);
          return request;
        }
        return indexedDB.open(name, version);
      }
    };
    const store = window.PacificEducationEvidenceStore.create({ indexedDB: wrappedIndexedDB });
    let firstError = null;
    try { await store.openDatabase(); }
    catch (error) { firstError = error.name; }
    const db = await store.openDatabase();
    const storesPresent = ["evidenceRecords", "evidenceMedia", "evidenceQuarantine",
      "migrationRuns", "storeMetadata", "evidenceReviewEvents"]
      .every(name => db.objectStoreNames.contains(name));
    store.close();
    return { openCalls, firstError, storesPresent };
  });
  expect(result.openCalls).toBe(2);
  expect(result.firstError).toBe("UnknownError");
  expect(result.storesPresent).toBe(true);
});

test("close during a pending open rejects the stale attempt and permits a fresh reopen", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const pending = store.openDatabase();
    store.close();
    let staleError = null;
    try { await pending; }
    catch (error) { staleError = error.code; }
    const reopened = await store.openDatabase();
    const usable = reopened.objectStoreNames.contains("evidenceRecords");
    store.close();
    return { staleError, usable };
  });
  expect(result).toEqual({ staleError: "STORE_CLOSED", usable: true });
});

test("simultaneous open calls share one connection attempt", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    let openCalls = 0;
    const wrappedIndexedDB = {
      open(name, version) {
        openCalls += 1;
        return indexedDB.open(name, version);
      }
    };
    const store = window.PacificEducationEvidenceStore.create({ indexedDB: wrappedIndexedDB });
    const [first, second] = await Promise.all([store.openDatabase(), store.openDatabase()]);
    const sameConnection = first === second;
    store.close();
    return { openCalls, sameConnection };
  });
  expect(result).toEqual({ openCalls: 1, sameConnection: true });
});

test("versionchange closes the old connection and clears its cached reference", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const oldConnection = await store.openDatabase();
    if (typeof oldConnection.onversionchange !== "function") {
      throw new Error("Evidence database did not register onversionchange");
    }
    oldConnection.onversionchange(new Event("versionchange"));
    const reopened = await store.openDatabase();
    const reopenedConnection = reopened !== oldConnection;
    const usable = reopened.objectStoreNames.contains("evidenceRecords");
    store.close();
    return { reopenedConnection, usable };
  });
  expect(result).toEqual({ reopenedConnection: true, usable: true });
});
