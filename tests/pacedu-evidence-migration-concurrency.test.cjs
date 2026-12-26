const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

test("concurrent migration workers cannot advance the same checkpoint twice or duplicate evidence", async ({ page }) => {
  await page.addInitScript(() => { window.__PACEDU_DISABLE_EVIDENCE_AUTOSTART__ = true; });
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(name => new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Evidence database deletion blocked"));
  }), "pacedu-evidence");
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceMigration.js" });

  const result = await page.evaluate(async () => {
    const raw = JSON.stringify([
      { responseId: "parallel-worker-a", response: "Learner evidence A" },
      { responseId: "parallel-worker-b", response: "Learner evidence B" }
    ]);
    const store = window.PacificEducationEvidenceStore.create();
    let arrivals = 0;
    let release;
    const barrier = new Promise(resolve => { release = resolve; });
    const migrationStore = Object.freeze({
      appendEvidence: async (record, media) => {
        arrivals += 1;
        if (arrivals === 2) release();
        await barrier;
        return store.appendEvidence(record, media);
      },
      quarantineLegacySource: store.quarantineLegacySource.bind(store),
      getEvidence: store.getEvidence.bind(store),
      getEvidenceMedia: store.getEvidenceMedia.bind(store),
      openDatabase: store.openDatabase.bind(store)
    });
    const migration = window.PacificEducationEvidenceMigration.create({
      store: migrationStore,
      batchSize: 25
    });
    const runId = "concurrent-resume-regression";
    await migration.prepareMigration({
      runId,
      sourceKey: "parallel-legacy-source",
      rawPayload: raw
    });

    const outcomes = await Promise.allSettled([
      migration.resumeMigration(runId, raw),
      migration.resumeMigration(runId, raw)
    ]);
    const checkpoint = await migration.getRun(runId);
    const evidence = await store.listEvidence({ sourceFeature: "legacy-migration", limit: 10 });
    const codes = outcomes.map(item => item.status === "rejected" ? item.reason.code : item.value.status);
    store.close();
    return {
      arrivals,
      codes,
      cursor: checkpoint.cursor,
      importedCount: checkpoint.importedCount,
      status: checkpoint.status,
      recordCount: evidence.records.length,
      responseIds: evidence.records.map(item => item.payload.legacyRecord.responseId).sort()
    };
  });

  expect(result.arrivals).toBe(4);
  expect(result.codes.filter(value => value === "imported")).toHaveLength(1);
  expect(result.codes.filter(value => value === "MIGRATION_CONFLICT")).toHaveLength(1);
  expect(result.cursor).toBe(2);
  expect(result.importedCount).toBe(2);
  expect(result.status).toBe("imported");
  expect(result.recordCount).toBe(2);
  expect(result.responseIds).toEqual(["parallel-worker-a", "parallel-worker-b"]);
});
