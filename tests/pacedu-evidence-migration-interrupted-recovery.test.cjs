const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

test("migration resumes idempotently after evidence commits but before checkpoint advances", async ({ page }) => {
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
    const raw = JSON.stringify([{
      responseId: "interrupted-photo",
      response: "Learner evidence survives interruption",
      photoDataUrl: "data:image/jpeg;base64,QUJDREVGRw=="
    }]);
    const store = window.PacificEducationEvidenceStore.create();
    let appendCalls = 0;
    let interruptOnce = true;
    const migrationStore = Object.freeze({
      appendEvidence: async (record, media) => {
        appendCalls += 1;
        const committed = await store.appendEvidence(record, media);
        if (interruptOnce) {
          interruptOnce = false;
          const error = new Error("Simulated interruption after durable evidence commit");
          error.code = "SIMULATED_INTERRUPTION";
          throw error;
        }
        return committed;
      },
      quarantineLegacySource: store.quarantineLegacySource.bind(store),
      getEvidence: store.getEvidence.bind(store),
      getEvidenceMedia: store.getEvidenceMedia.bind(store),
      openDatabase: store.openDatabase.bind(store)
    });
    const migration = window.PacificEducationEvidenceMigration.create({
      store: migrationStore,
      batchSize: 10
    });
    const runId = "interrupted-checkpoint-recovery";
    await migration.prepareMigration({
      runId,
      sourceKey: "interrupted-legacy-source",
      rawPayload: raw
    });

    let interruptionCode = null;
    try {
      await migration.resumeMigration(runId, raw);
    } catch (error) {
      interruptionCode = error.code;
    }
    const afterInterruption = await migration.getRun(runId);
    const evidenceAfterInterruption = await store.listEvidence({
      sourceFeature: "legacy-migration",
      limit: 10
    });

    const resumed = await migration.resumeMigration(runId, raw);
    const verified = await migration.verifyMigration(runId, raw);
    const finalEvidence = await store.listEvidence({
      sourceFeature: "legacy-migration",
      limit: 10
    });
    const imported = finalEvidence.records[0];
    const media = imported && await store.getEvidenceMedia(imported.mediaIds[0]);
    const output = {
      interruptionCode,
      cursorAfterInterruption: afterInterruption.cursor,
      importedCountAfterInterruption: afterInterruption.importedCount,
      evidenceCountAfterInterruption: evidenceAfterInterruption.records.length,
      appendCalls,
      resumedStatus: resumed.status,
      verifiedStatus: verified.status,
      finalCursor: (await migration.getRun(runId)).cursor,
      finalImportedCount: (await migration.getRun(runId)).importedCount,
      finalEvidenceCount: finalEvidence.records.length,
      mediaCount: imported ? imported.mediaIds.length : 0,
      mediaText: media ? await media.blob.text() : null
    };
    store.close();
    return output;
  });

  expect(result).toEqual({
    interruptionCode: "SIMULATED_INTERRUPTION",
    cursorAfterInterruption: 0,
    importedCountAfterInterruption: 0,
    evidenceCountAfterInterruption: 1,
    appendCalls: 2,
    resumedStatus: "imported",
    verifiedStatus: "verified",
    finalCursor: 1,
    finalImportedCount: 1,
    finalEvidenceCount: 1,
    mediaCount: 1,
    mediaText: "ABCDEFG"
  });
});
