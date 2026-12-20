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
    const first = await store.updateEvidence("record-revision", 1, { payload: { comment: "approved" } });
    let staleCode = null;
    try {
      await store.updateEvidence("record-revision", 1, { payload: { comment: "stale overwrite" } });
    } catch (error) { staleCode = error.code; }
    const current = await store.getEvidence("record-revision");
    store.close();
    return { first, staleCode, revision: current.revision, comment: current.payload.comment };
  });
  expect(result).toEqual({
    first: { status: "updated", recordId: "record-revision", revision: 2 },
    staleCode: "REVISION_CONFLICT",
    revision: 2,
    comment: "approved"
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
