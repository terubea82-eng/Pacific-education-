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
    localStorage.removeItem("pacificEducationActivityResponses");
    localStorage.removeItem("pacificEducationHomeSubmissions");
    localStorage.removeItem("pacificEducationOfflineProgressQueue");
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

  expect(result.runtime.status).toBe("completed");
  expect(result.runtime.sources.map(item => item.status)).toEqual(["verified", "verified", "verified"]);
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
