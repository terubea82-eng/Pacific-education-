const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";
const databaseName = "pacedu-evidence";

async function resetEvidence(page) {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(name => new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Evidence database deletion blocked"));
  }), databaseName);
  await page.evaluate(() => {
    [
      "pacificEducationActivityResponses",
      "pacificEducationHomeSubmissions",
      "pacificEducationOfflineProgressQueue",
      "pacificEducationRoleActivityEvidenceV1",
      "pacificEducationStudentDailyActivityProgressV1",
      "pacificEducationTermBaselineAssessments",
      "pacificEducationAssessments"
    ].forEach(key => localStorage.removeItem(key));
  });
}

async function loadRuntime(page) {
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceRuntime.js" });
  await page.waitForFunction(() => {
    const status = window.PacificEducationEvidenceRuntime && window.PacificEducationEvidenceRuntime.status();
    return status && status.status !== "running" && status.status !== "not_started";
  });
}

test("live runtime migration imports learner, home and offline snapshots without changing legacy sources", async ({ page }) => {
  await resetEvidence(page);
  const source = {
    activity: JSON.stringify([
      { responseId: "text-1", response: "A", reviewStatus: "pending-teacher-review" },
      { responseId: "photo-1", response: "Photo attached", photoDataUrl: "data:image/jpeg;base64,QUJDREVGRw==" }
    ]),
    home: JSON.stringify([{ submissionId: "home-1", audioDataUrl: "data:audio/webm;base64,QUJD" }]),
    queue: JSON.stringify([{ type: "progress", lessonId: "lesson-1", dayNumber: 1, completed: true }])
  };
  await page.evaluate(values => {
    localStorage.setItem("pacificEducationActivityResponses", values.activity);
    localStorage.setItem("pacificEducationHomeSubmissions", values.home);
    localStorage.setItem("pacificEducationOfflineProgressQueue", values.queue);
  }, source);

  await loadRuntime(page);

  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const db = await store.openDatabase();
    const tx = db.transaction(["evidenceRecords", "evidenceMedia", "evidenceQuarantine"], "readonly");
    const records = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceRecords").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const mediaRows = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceMedia").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const quarantineCount = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceQuarantine").count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const runtime = window.PacificEducationEvidenceRuntime.status();
    const photo = records.find(row => row.payload.legacyRecord.responseId === "photo-1");
    const home = records.find(row => row.payload.legacyRecord.submissionId === "home-1");
    const photoMedia = photo && await store.getEvidenceMedia(photo.mediaIds[0]);
    const audioMedia = home && await store.getEvidenceMedia(home.mediaIds[0]);
    db.close();
    store.close();
    return {
      runtime,
      recordCount: records.length,
      mediaCount: mediaRows.length,
      quarantineCount,
      photoDeferred: !!(photo && photo.payload.legacyRecord.photoDataUrl.__paceduDeferredMedia),
      photoMime: photo && photo.payload.legacyRecord.photoDataUrl.mimeType,
      photoMediaText: photoMedia && await photoMedia.blob.text(),
      audioDeferred: !!(home && home.payload.legacyRecord.audioDataUrl.__paceduDeferredMedia),
      audioMediaText: audioMedia && await audioMedia.blob.text(),
      mediaChecksumsPresent: mediaRows.every(item => /^[a-f0-9]{64}$/.test(item.checksum)),
      originalActivity: localStorage.getItem("pacificEducationActivityResponses"),
      originalHome: localStorage.getItem("pacificEducationHomeSubmissions"),
      originalQueue: localStorage.getItem("pacificEducationOfflineProgressQueue")
    };
  });

  expect(result.runtime.status, JSON.stringify(result.runtime)).toBe("completed");
  expect(result.runtime.sources.map(item => item.status)).toEqual(["verified", "verified", "verified", "empty", "empty", "empty", "empty", "empty"]);
  expect(result.recordCount).toBe(4);
  expect(result.mediaCount).toBe(2);
  expect(result.quarantineCount).toBe(0);
  expect(result.photoDeferred).toBe(true);
  expect(result.photoMime).toBe("image/jpeg");
  expect(result.audioDeferred).toBe(true);
  expect(result.photoMediaText).toBe("ABCDEFG");
  expect(result.audioMediaText).toBe("ABC");
  expect(result.mediaChecksumsPresent).toBe(true);
  expect(result.originalActivity).toBe(source.activity);
  expect(result.originalHome).toBe(source.home);
  expect(result.originalQueue).toBe(source.queue);
});

test("malformed legacy source is quarantined and the original bytes remain unchanged", async ({ page }) => {
  await resetEvidence(page);
  const malformed = "[{broken learner evidence";
  await page.evaluate(value => localStorage.setItem("pacificEducationActivityResponses", value), malformed);
  await loadRuntime(page);

  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const db = await store.openDatabase();
    const tx = db.transaction("evidenceQuarantine", "readonly");
    const rows = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceQuarantine").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    store.close();
    return {
      status: window.PacificEducationEvidenceRuntime.status().sources[0].status,
      reason: rows[0] && rows[0].reasonCode,
      rawPayload: rows[0] && rows[0].rawPayload,
      original: localStorage.getItem("pacificEducationActivityResponses")
    };
  });
  expect(result).toEqual({
    status: "quarantined",
    reason: "MALFORMED_SOURCE",
    rawPayload: malformed,
    original: malformed
  });
});

test("oversized legacy record is blocked without rewriting or truncating its source", async ({ page }) => {
  await resetEvidence(page);
  const oversized = JSON.stringify([{ response: "x".repeat(140000) }]);
  await page.evaluate(value => localStorage.setItem("pacificEducationActivityResponses", value), oversized);
  await loadRuntime(page);
  const result = await page.evaluate(() => ({
    status: window.PacificEducationEvidenceRuntime.status().sources[0].status,
    reason: window.PacificEducationEvidenceRuntime.status().sources[0].reason,
    original: localStorage.getItem("pacificEducationActivityResponses")
  }));
  expect(result.status).toBe("blocked");
  expect(result.reason).toBe("LEGACY_RECORD_TOO_LARGE");
  expect(result.original).toBe(oversized);
});


test("live runtime migrates object-map role evidence and daily progress plus assessment arrays without changing source keys", async ({ page }) => {
  await resetEvidence(page);
  const source = {
    role: JSON.stringify({
      "role:student|activity-a": { role: "student", response: "Learner work", completed: true },
      "role:teacher|activity-b": { role: "teacher", response: "Teacher work", completed: true }
    }),
    progress: JSON.stringify({
      "1:English": { completed: true, day: 1, subject: "English" },
      "2:Mathematics": { completed: true, day: 2, subject: "Mathematics" }
    }),
    baseline: JSON.stringify([{ id: "baseline-a", studentId: "student-a", percentage: 25 }]),
    assessments: JSON.stringify([{ assessment: "phonics", score: 3, total: 5, percentage: 60 }])
  };
  await page.evaluate(values => {
    localStorage.setItem("pacificEducationRoleActivityEvidenceV1", values.role);
    localStorage.setItem("pacificEducationStudentDailyActivityProgressV1", values.progress);
    localStorage.setItem("pacificEducationTermBaselineAssessments", values.baseline);
    localStorage.setItem("pacificEducationAssessments", values.assessments);
  }, source);

  await loadRuntime(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const db = await store.openDatabase();
    const tx = db.transaction("evidenceRecords", "readonly");
    const records = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceRecords").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const roleRows = records.filter(row => row.legacySourceKey === "pacificEducationRoleActivityEvidenceV1");
    const progressRows = records.filter(row => row.legacySourceKey === "pacificEducationStudentDailyActivityProgressV1");
    const baselineRows = records.filter(row => row.legacySourceKey === "pacificEducationTermBaselineAssessments");
    const assessmentRows = records.filter(row => row.legacySourceKey === "pacificEducationAssessments");
    const runtime = window.PacificEducationEvidenceRuntime.status();
    db.close();
    store.close();
    return {
      runtime,
      roleIds: roleRows.map(row => row.legacySourceRecordId).sort(),
      rolePayloads: roleRows.map(row => row.payload.legacyRecord).sort((a,b) => a.role.localeCompare(b.role)),
      progressIds: progressRows.map(row => row.legacySourceRecordId).sort(),
      baselineCount: baselineRows.length,
      assessmentCount: assessmentRows.length,
      originals: {
        role: localStorage.getItem("pacificEducationRoleActivityEvidenceV1"),
        progress: localStorage.getItem("pacificEducationStudentDailyActivityProgressV1"),
        baseline: localStorage.getItem("pacificEducationTermBaselineAssessments"),
        assessments: localStorage.getItem("pacificEducationAssessments")
      }
    };
  });

  expect(result.runtime.status).toBe("completed");
  expect(result.runtime.sources.slice(3).map(item => item.status)).toEqual(["verified", "verified", "verified", "verified", "empty"]);
  expect(result.roleIds).toEqual(["role:student|activity-a", "role:teacher|activity-b"]);
  expect(result.rolePayloads.map(item => item.response).sort()).toEqual(["Learner work", "Teacher work"]);
  expect(result.progressIds).toEqual(["1:English", "2:Mathematics"]);
  expect(result.baselineCount).toBe(1);
  expect(result.assessmentCount).toBe(1);
  expect(result.originals).toEqual(source);
});


test("blocked legacy media exposes a diagnostic and preserves the original source", async ({ page }) => {
  await resetEvidence(page);
  const invalidMedia = JSON.stringify([{
    responseId: "invalid-media-1",
    response: "Attachment",
    photoDataUrl: "data:image/jpeg;base64,%%%NOT_BASE64%%%"
  }]);
  await page.evaluate(value => localStorage.setItem("pacificEducationActivityResponses", value), invalidMedia);
  await loadRuntime(page);

  const result = await page.evaluate(() => ({
    runtime: window.PacificEducationEvidenceRuntime.status(),
    original: localStorage.getItem("pacificEducationActivityResponses")
  }));
  const source = result.runtime.sources[0];

  expect(result.runtime.status, JSON.stringify(result.runtime)).toBe("blocked");
  expect(source.status).toBe("blocked");
  expect(source.reason, JSON.stringify(source)).toBe("INVALID_LEGACY_MEDIA");
  expect(source.diagnostic).toContain("could not be decoded");
  expect(result.original).toBe(invalidMedia);
});


test("invalid media later in a migration batch is rejected before any batch records are written", async ({ page }) => {
  await resetEvidence(page);
  const source = JSON.stringify([
    { responseId: "valid-before-invalid", response: "Keep this learner work" },
    {
      responseId: "invalid-media-after-valid",
      response: "Attachment",
      photoDataUrl: "data:image/jpeg;base64,%%%NOT_BASE64%%%"
    }
  ]);
  await page.evaluate(value => localStorage.setItem("pacificEducationActivityResponses", value), source);
  await loadRuntime(page);

  const result = await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("pacedu-evidence");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction(["evidenceRecords", "migrationRuns"], "readonly");
    const records = await new Promise((resolve, reject) => {
      const request = tx.objectStore("evidenceRecords").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const runs = await new Promise((resolve, reject) => {
      const request = tx.objectStore("migrationRuns").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const runtime = window.PacificEducationEvidenceRuntime.status();
    db.close();
    return {
      runtime,
      records: records.filter(row => row.legacySourceKey === "pacificEducationActivityResponses"),
      run: runs.find(row => row.sourceKey === "pacificEducationActivityResponses"),
      original: localStorage.getItem("pacificEducationActivityResponses")
    };
  });

  expect(result.runtime.status).toBe("blocked");
  expect(result.runtime.sources[0].reason).toBe("INVALID_LEGACY_MEDIA");
  expect(result.records).toHaveLength(0);
  expect(result.run.cursor).toBe(0);
  expect(result.run.importedCount).toBe(0);
  expect(result.original).toBe(source);
});

test("interrupted migration resumes idempotently without duplicate evidence or skipped records", async ({ page }) => {
  await resetEvidence(page);
  const raw = JSON.stringify([
    { responseId: "recovery-1", response: "First learner response" },
    { responseId: "recovery-2", response: "Second learner response" }
  ]);
  await page.evaluate(value => localStorage.setItem("pacificEducationActivityResponses", value), raw);
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });

  const result = await page.evaluate(async rawPayload => {
    const store = window.PacificEducationEvidenceStore.create();
    let interruptAfterFirstAppend = false;
    // The production store is frozen. Use a narrow adapter rather than a Proxy
    // that violates Proxy invariants for its non-configurable appendEvidence method.
    const migrationStore = Object.freeze({
      appendEvidence: async (record, media) => {
        const saved = await store.appendEvidence(record, media);
        if (interruptAfterFirstAppend) {
          interruptAfterFirstAppend = false;
          throw new Error("simulated interruption after first durable record");
        }
        return saved;
      },
      quarantineLegacySource: store.quarantineLegacySource.bind(store),
      getEvidence: store.getEvidence.bind(store),
      getEvidenceMedia: store.getEvidenceMedia.bind(store),
      openDatabase: store.openDatabase.bind(store)
    });
    const migration = window.PacificEducationEvidenceMigration.create({ store: migrationStore, batchSize: 25 });
    const sourceKey = "pacificEducationActivityResponses";
    const runId = "interrupted-recovery-regression";
    await migration.prepareMigration({ runId, sourceKey, rawPayload });
    interruptAfterFirstAppend = true;
    let interruption = "";
    try { await migration.resumeMigration(runId, rawPayload); }
    catch (error) { interruption = error.message; }
    const checkpointAfterInterruption = await migration.getRun(runId);
    const resumed = await migration.resumeMigration(runId, rawPayload);
    const checkpointAfterResume = await migration.getRun(runId);
    const records = await store.listEvidence({ sourceFeature: "legacy-migration", limit: 100 });
    const sourceUnchanged = localStorage.getItem(sourceKey) === rawPayload;
    store.close();
    return {
      interruption,
      checkpointAfterInterruption: {
        cursor: checkpointAfterInterruption.cursor,
        importedCount: checkpointAfterInterruption.importedCount
      },
      resumed,
      checkpointAfterResume: {
        cursor: checkpointAfterResume.cursor,
        importedCount: checkpointAfterResume.importedCount,
        status: checkpointAfterResume.status
      },
      recordCount: records.records.length,
      responseIds: records.records.map(row => row.payload.legacyRecord.responseId).sort(),
      sourceUnchanged
    };
  }, raw);

  expect(result.interruption).toBe("simulated interruption after first durable record");
  expect(result.checkpointAfterInterruption).toEqual({ cursor: 0, importedCount: 0 });
  expect(result.resumed.status).toBe("imported");
  expect(result.checkpointAfterResume).toEqual({ cursor: 2, importedCount: 2, status: "imported" });
  expect(result.recordCount).toBe(2);
  expect(result.responseIds).toEqual(["recovery-1", "recovery-2"]);
  expect(result.sourceUnchanged).toBe(true);
});


test("migration verification fails closed when a committed attachment is missing", async ({ page }) => {
  await resetEvidence(page);
  const raw = JSON.stringify([{
    responseId: "media-readback-1",
    response: "Learner evidence with a photo",
    photoDataUrl: "data:image/jpeg;base64,QUJDREVGRw=="
  }]);
  await page.evaluate(value => localStorage.setItem("pacificEducationActivityResponses", value), raw);
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });

  const result = await page.evaluate(async rawPayload => {
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store });
    const runId = "media-readback-integrity";
    const sourceKey = "pacificEducationActivityResponses";
    await migration.prepareMigration({ runId, sourceKey, rawPayload });
    await migration.resumeMigration(runId, rawPayload);
    const saved = await store.listEvidence({ sourceFeature: "legacy-migration", limit: 10 });
    const mediaId = saved.records[0].mediaIds[0];
    const db = await store.openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("evidenceMedia", "readwrite");
      tx.objectStore("evidenceMedia").delete(mediaId);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("media deletion aborted"));
    });
    let verificationError = null;
    try { await migration.verifyMigration(runId, rawPayload); }
    catch (error) { verificationError = error.code || error.message; }
    const sourceUnchanged = localStorage.getItem(sourceKey) === rawPayload;
    db.close();
    store.close();
    return { verificationError, sourceUnchanged, mediaId };
  }, raw);

  expect(result.verificationError).toBe("MIGRATION_MEDIA_INTEGRITY_FAILED");
  expect(result.sourceUnchanged).toBe(true);
  expect(result.mediaId).toBeTruthy();
});
