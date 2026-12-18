const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

test("native Chromium IndexedDB preserves evidence across concurrent writes and safe migration", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
  const result = await page.evaluate(async () => {
    const name = "PacEduNativeBrowserEvidenceTest";
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = resolve;
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("delete blocked"));
    });
    const store = window.PacificEducationEvidenceStore.create({ databaseName: name });
    const writes = await Promise.all(Array.from({ length: 50 }, (_, index) => store.append({
      eventId: "native-event-" + index,
      learnerId: "learner-" + (index % 3),
      classId: "class-1",
      subjectId: "mathematics",
      dayNumber: index + 1
    })));
    const listed = await store.list();
    const first = await store.append({ eventId: "fixed-event", learnerId: "learner-a", score: 3 });
    const collision = await store.append({ eventId: "fixed-event", learnerId: "learner-a", score: 9 });

    let raw = '{"damaged":';
    const badStorage = { getItem() { return raw; } };
    const quarantine = await store.migrateLegacy(badStorage, "old-damaged-records");
    const db = await store.open();
    const quarantined = await new Promise((resolve, reject) => {
      const tx = db.transaction(["quarantine"], "readonly");
      const request = tx.objectStore("quarantine").getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const rawPreserved = badStorage.getItem("old-damaged-records") === raw;
    await store.close();
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = resolve;
      request.onerror = () => reject(request.error);
    });
    return {
      allWritesSucceeded: writes.every(item => item.success),
      recordCount: listed.items.length,
      firstAppendSucceeded: first.success,
      collisionRejected: !collision.success && collision.reason === "EVENT_ID_COLLISION",
      quarantineStatus: quarantine.status,
      quarantinedRawExact: quarantined.length === 1 && quarantined[0].rawValue === raw,
      rawPreserved
    };
  });
  expect(result).toEqual({
    allWritesSucceeded: true,
    recordCount: 50,
    firstAppendSucceeded: true,
    collisionRejected: true,
    quarantineStatus: "QUARANTINED",
    quarantinedRawExact: true,
    rawPreserved: true
  });
});
