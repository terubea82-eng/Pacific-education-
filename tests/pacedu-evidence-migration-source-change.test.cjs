const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

test("migration blocks a changed legacy source between batches without overwriting imported evidence", async ({ page }) => {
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
    const original = JSON.stringify([
      { responseId: "source-stable-a", response: "First reviewed response" },
      { responseId: "source-stable-b", response: "Second reviewed response" }
    ]);
    const changed = JSON.stringify([
      { responseId: "source-stable-a", response: "First reviewed response" },
      { responseId: "source-stable-b", response: "Changed response must not be imported" }
    ]);
    const store = window.PacificEducationEvidenceStore.create();
    const migration = window.PacificEducationEvidenceMigration.create({ store, batchSize: 1 });
    const runId = "source-change-between-batches";
    await migration.prepareMigration({
      runId,
      sourceKey: "source-change-legacy-source",
      rawPayload: original
    });

    const firstBatch = await migration.resumeMigration(runId, original);
    let changedSourceCode = null;
    try {
      await migration.resumeMigration(runId, changed);
    } catch (error) {
      changedSourceCode = error.code;
    }
    const checkpoint = await migration.getRun(runId);
    const evidence = await store.listEvidence({ sourceFeature: "legacy-migration", limit: 10 });
    const retryCode = await migration.resumeMigration(runId, original).then(
      () => null,
      error => error.code
    );
    const output = {
      firstBatchStatus: firstBatch.status,
      firstBatchCursor: firstBatch.cursor,
      changedSourceCode,
      checkpointStatus: checkpoint.status,
      checkpointCursor: checkpoint.cursor,
      checkpointImportedCount: checkpoint.importedCount,
      evidenceCount: evidence.records.length,
      importedResponses: evidence.records.map(item => item.payload.legacyRecord.response),
      retryCode
    };
    store.close();
    return output;
  });

  expect(result).toEqual({
    firstBatchStatus: "in_progress",
    firstBatchCursor: 1,
    changedSourceCode: "MIGRATION_SOURCE_CHANGED",
    checkpointStatus: "source_changed",
    checkpointCursor: 1,
    checkpointImportedCount: 1,
    evidenceCount: 1,
    importedResponses: ["First reviewed response"],
    retryCode: "MIGRATION_BLOCKED"
  });
});
