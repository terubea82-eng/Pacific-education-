const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

async function resetDatabase(page) {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase("pacedu-evidence");
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Evidence database deletion blocked"));
  }));
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
}

test("evidence listing is bounded, ordered, filterable, and resumes from an exclusive record cursor", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    for (const item of [
      { recordId: "record-a", eventId: "event-a", recordType: "camera-evidence", sourceFeature: "camera" },
      { recordId: "record-b", eventId: "event-b", recordType: "learner-response", sourceFeature: "activity" },
      { recordId: "record-c", eventId: "event-c", recordType: "camera-evidence", sourceFeature: "camera" },
      { recordId: "record-d", eventId: "event-d", recordType: "camera-evidence", sourceFeature: "other" }
    ]) {
      await store.appendEvidence(Object.assign({ payload: {} }, item), []);
    }
    const first = await store.listEvidence({ limit: 2 });
    const second = await store.listEvidence({ limit: 2, afterRecordId: first.nextCursor });
    const filtered = await store.listEvidence({ limit: 10, recordType: "camera-evidence", sourceFeature: "camera" });
    let invalidLimit = null;
    try { await store.listEvidence({ limit: 101 }); } catch (error) { invalidLimit = error.code; }
    let invalidCursor = null;
    try { await store.listEvidence({ afterRecordId: "" }); } catch (error) { invalidCursor = error.code; }
    store.close();
    return {
      firstIds: first.records.map(row => row.recordId),
      firstHasMore: first.hasMore,
      secondIds: second.records.map(row => row.recordId),
      secondHasMore: second.hasMore,
      filteredIds: filtered.records.map(row => row.recordId),
      invalidLimit,
      invalidCursor
    };
  });
  expect(result).toEqual({
    firstIds: ["record-a", "record-b"],
    firstHasMore: true,
    secondIds: ["record-c", "record-d"],
    secondHasMore: false,
    filteredIds: ["record-a", "record-c"],
    invalidLimit: "INVALID_PAGE_SIZE",
    invalidCursor: "INVALID_CURSOR"
  });
});

test("empty evidence listing returns an empty terminal page", async ({ page }) => {
  await resetDatabase(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    const pageResult = await store.listEvidence();
    store.close();
    return pageResult;
  });
  expect(result).toEqual({ records: [], nextCursor: null, hasMore: false });
});
