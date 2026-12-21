"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const adapterSource = fs.readFileSync(path.join(__dirname, "../src/js/pacificEducationSyntheticIndexedDBAdapter.js"), "utf8");

test("real Chromium IndexedDB transactions preserve synthetic state and photo/audio Blob bytes", async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.route("http://localhost/**", route => route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>PacEdu synthetic IDB test</title>" }));
    await page.goto("http://localhost/");
    await page.addScriptTag({ content: adapterSource });
    const result = await page.evaluate(async () => {
      const adapter = window.PacEduSyntheticIndexedDB.createAdapter();
      const bytesPhoto = new Uint8Array([0, 1, 2, 3, 250, 251, 252]);
      const bytesAudio = new Uint8Array([11, 22, 33, 44, 55, 66]);
      const photo = new Blob([bytesPhoto], { type: "image/png" });
      const audio = new Blob([bytesAudio], { type: "audio/webm" });
      const first = await adapter.compareAndSwap(null, "synthetic-envelope-v1", [
        { id: "synthetic-photo-1", blob: photo },
        { id: "synthetic-audio-1", blob: audio }
      ]);
      const failedCas = await adapter.compareAndSwap("stale-value", "should-not-commit");
      const photoRead = await adapter.readMedia("synthetic-photo-1");
      const audioRead = await adapter.readMedia("synthetic-audio-1");
      const photoBytes = Array.from(new Uint8Array(await photoRead.blob.arrayBuffer()));
      const audioBytes = Array.from(new Uint8Array(await audioRead.blob.arrayBuffer()));
      const state = await adapter.read();
      await adapter.close();
      const reopened = window.PacEduSyntheticIndexedDB.createAdapter();
      const afterReopen = await reopened.read();
      const photoAgain = await reopened.readMedia("synthetic-photo-1");
      const backup = await reopened.exportBackup();
      const restoreTarget = window.PacEduSyntheticIndexedDB.createAdapter({ databaseName: "pacedu-synthetic-persistence-restore-test" });
      const restored = await restoreTarget.restoreBackup(backup);
      const restoredState = await restoreTarget.read();
      const restoredPhoto = await restoreTarget.readMedia("synthetic-photo-1");
      const restoredAudio = await restoreTarget.readMedia("synthetic-audio-1");
      const conflictTarget = window.PacEduSyntheticIndexedDB.createAdapter({ databaseName: "pacedu-synthetic-persistence-conflict-test" });
      await conflictTarget.compareAndSwap(null, "pre-existing-synthetic-target");
      let nonEmptyRestoreRejected = false;
      try { await conflictTarget.restoreBackup(backup); } catch (_) { nonEmptyRestoreRejected = true; }
      const conflictState = await conflictTarget.read();
      const graph = window.PacEduSyntheticIndexedDB.createAdapter({ databaseName: "pacedu-synthetic-persistence-evidence-graph" });
      const responseGraph = { responses: [{ id: "response-001", photoId: "photo-001", audioId: "audio-001" }], reviews: [{ id: "review-001", responseId: "response-001", decision: "approved" }] };
      const graphPhoto = new Blob([new Uint8Array([9, 8, 7, 6])], { type: "image/png" });
      const graphAudio = new Blob([new Uint8Array([5, 4, 3, 2, 1])], { type: "audio/webm" });
      const graphWrite = await graph.compareAndSwap(null, responseGraph, [{ id: "photo-001", blob: graphPhoto }, { id: "audio-001", blob: graphAudio }]);
      const graphState = await graph.read();
      const graphPhotoRead = await graph.readMedia("photo-001");
      const graphAudioRead = await graph.readMedia("audio-001");
      const graphBackup = await graph.exportBackup();
      const graphRestore = window.PacEduSyntheticIndexedDB.createAdapter({ databaseName: "pacedu-synthetic-persistence-evidence-restore" });
      await graphRestore.restoreBackup(graphBackup);
      const graphRestoredState = await graphRestore.read();
      const graphRestoredPhoto = await graphRestore.readMedia("photo-001");
      const graphRestoredAudio = await graphRestore.readMedia("audio-001");
      await graph.destroyIsolatedDatabase();
      await graphRestore.destroyIsolatedDatabase();
      const abortDbName = "pacedu-synthetic-persistence-abort-test";
      const setupRequest = indexedDB.open(abortDbName, 1);
      await new Promise((resolve, reject) => {
        setupRequest.onupgradeneeded = () => {
          const db = setupRequest.result;
          db.createObjectStore("state");
          const quarantineStore = db.createObjectStore("quarantine", { autoIncrement: true });
          quarantineStore.createIndex("uniqueReason", "reason", { unique: true });
          db.createObjectStore("media");
        };
        setupRequest.onsuccess = () => { setupRequest.result.close(); resolve(); };
        setupRequest.onerror = () => reject(setupRequest.error);
      });
      const abortTarget = window.PacEduSyntheticIndexedDB.createAdapter({ databaseName: abortDbName });
      const abortBackup = { format: "PACEDU_SYNTHETIC_IDB_BACKUP_V1", state: "must-rollback", quarantine: [{ reason: "duplicate" }, { reason: "duplicate" }], media: [], counts: { state: 1, quarantine: 2, media: 0 } };
      let transactionAbortObserved = false;
      try { await abortTarget.restoreBackup(abortBackup); } catch (_) { transactionAbortObserved = true; }
      const abortState = await abortTarget.read();
      const abortQuarantine = await abortTarget.listQuarantine();
      // Close every connection, then reopen the same database to prove that
      // the aborted transaction left no partially committed records on disk.
      await abortTarget.close();
      const abortReopened = window.PacEduSyntheticIndexedDB.createAdapter({ databaseName: abortDbName });
      const abortStateAfterReopen = await abortReopened.read();
      const abortQuarantineAfterReopen = await abortReopened.listQuarantine();
      await abortReopened.destroyIsolatedDatabase();

      // Synthetic migration journal: interrupted data + marker writes must
      // roll back together; after reopening, the migration can safely resume.
      const migrationDbName = "pacedu-synthetic-persistence-migration-recovery";
      const migrationOpen = indexedDB.open(migrationDbName, 1);
      await new Promise((resolve, reject) => {
        migrationOpen.onupgradeneeded = () => {
          migrationOpen.result.createObjectStore("records", { keyPath: "id" });
          migrationOpen.result.createObjectStore("migration", { keyPath: "id" });
        };
        migrationOpen.onsuccess = () => {
          const db = migrationOpen.result;
          const tx = db.transaction(["records"], "readwrite");
          tx.objectStore("records").put({ id: "learner-synthetic-1", schemaVersion: 1, value: "preserve-me" });
          tx.oncomplete = () => { db.close(); resolve(); };
          tx.onerror = () => reject(tx.error);
        };
        migrationOpen.onerror = () => reject(migrationOpen.error);
      });
      const interruptedDb = await new Promise((resolve, reject) => {
        const request = indexedDB.open(migrationDbName, 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      let migrationInterrupted = false;
      await new Promise(resolve => {
        const tx = interruptedDb.transaction(["records", "migration"], "readwrite");
        const records = tx.objectStore("records");
        const get = records.get("learner-synthetic-1");
        get.onsuccess = () => {
          records.put({ ...get.result, schemaVersion: 2, migrated: true });
          tx.objectStore("migration").put({ id: "schema-v2", status: "complete" });
          tx.abort();
        };
        tx.onabort = () => { migrationInterrupted = true; interruptedDb.close(); resolve(); };
        tx.onerror = () => {};
      });
      const migrationReopened = await new Promise((resolve, reject) => {
        const request = indexedDB.open(migrationDbName, 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const interruptedSnapshot = await new Promise((resolve, reject) => {
        const tx = migrationReopened.transaction(["records", "migration"], "readonly");
        let record, marker;
        const a = tx.objectStore("records").get("learner-synthetic-1");
        const b = tx.objectStore("migration").get("schema-v2");
        a.onsuccess = () => { record = a.result; };
        b.onsuccess = () => { marker = b.result || null; };
        tx.oncomplete = () => resolve({ record, marker });
        tx.onerror = () => reject(tx.error);
      });
      const resumeTx = migrationReopened.transaction(["records", "migration"], "readwrite");
      const resumeRecords = resumeTx.objectStore("records");
      const resumeMarker = resumeTx.objectStore("migration");
      const resumeGet = resumeRecords.get("learner-synthetic-1");
      resumeGet.onsuccess = () => {
        const current = resumeGet.result;
        const markerRequest = resumeMarker.get("schema-v2");
        markerRequest.onsuccess = () => {
          if (!markerRequest.result) {
            resumeRecords.put({ ...current, schemaVersion: 2, migrated: true });
            resumeMarker.put({ id: "schema-v2", status: "complete" });
          }
        };
      };
      await new Promise((resolve, reject) => {
        resumeTx.oncomplete = resolve;
        resumeTx.onerror = () => reject(resumeTx.error);
        resumeTx.onabort = () => reject(resumeTx.error || new Error("MIGRATION_RESUME_ABORTED"));
      });
      migrationReopened.close();
      const migrationFinalDb = await new Promise((resolve, reject) => {
        const request = indexedDB.open(migrationDbName, 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const migrationFinal = await new Promise((resolve, reject) => {
        const tx = migrationFinalDb.transaction(["records", "migration"], "readonly");
        let record, marker;
        const a = tx.objectStore("records").get("learner-synthetic-1");
        const b = tx.objectStore("migration").get("schema-v2");
        a.onsuccess = () => { record = a.result; };
        b.onsuccess = () => { marker = b.result || null; };
        tx.oncomplete = () => resolve({ record, marker });
        tx.onerror = () => reject(tx.error);
      });
      migrationFinalDb.close();
      await new Promise((resolve, reject) => {
        const request = indexedDB.deleteDatabase(migrationDbName);
        request.onsuccess = resolve;
        request.onerror = () => reject(request.error);
      });
      await reopened.destroyIsolatedDatabase();
      await restoreTarget.destroyIsolatedDatabase();
      await conflictTarget.destroyIsolatedDatabase();
      return {
        first, failedCas, photoOk: photoRead.ok, audioOk: audioRead.ok,
        photoBytes, audioBytes, state: state.raw, afterReopen: afterReopen.raw,
        reopenedPhotoOk: photoAgain.ok, photoSha: photoRead.sha256, audioSha: audioRead.sha256,
        backupCounts: backup.counts, restored: restored.restored, restoredState: restoredState.raw,
        restoredPhotoOk: restoredPhoto.ok, restoredAudioOk: restoredAudio.ok,
        nonEmptyRestoreRejected, conflictState: conflictState.raw,
        graphWrite, graphResponseId: graphState.raw.responses[0].id,
        graphPhotoLink: graphState.raw.responses[0].photoId, graphAudioLink: graphState.raw.responses[0].audioId,
        graphReviewLink: graphState.raw.reviews[0].responseId,
        graphPhotoOk: graphPhotoRead.ok, graphAudioOk: graphAudioRead.ok, graphBackupCounts: graphBackup.counts,
        graphRestoredReviewLink: graphRestoredState.raw.reviews[0].responseId,
        graphRestoredPhotoOk: graphRestoredPhoto.ok, graphRestoredAudioOk: graphRestoredAudio.ok,
        transactionAbortObserved, abortState: abortState.raw, abortQuarantineCount: abortQuarantine.length,
        abortStateAfterReopen: abortStateAfterReopen.raw,
        abortQuarantineAfterReopenCount: abortQuarantineAfterReopen.length,
        migrationInterrupted, interruptedSchemaVersion: interruptedSnapshot.record.schemaVersion,
        interruptedMarker: interruptedSnapshot.marker,
        migratedSchemaVersion: migrationFinal.record.schemaVersion,
        migrationMarkerStatus: migrationFinal.marker.status
      };
    });
    assert.equal(result.first, true);
    assert.equal(result.failedCas, false);
    assert.equal(result.photoOk, true);
    assert.equal(result.audioOk, true);
    assert.deepEqual(result.photoBytes, [0, 1, 2, 3, 250, 251, 252]);
    assert.deepEqual(result.audioBytes, [11, 22, 33, 44, 55, 66]);
    assert.equal(result.state, "synthetic-envelope-v1");
    assert.equal(result.afterReopen, "synthetic-envelope-v1");
    assert.equal(result.reopenedPhotoOk, true);
    assert.equal(result.photoSha.length, 64);
    assert.equal(result.audioSha.length, 64);
    assert.deepEqual(result.backupCounts, { state: 1, quarantine: 0, media: 2 });
    assert.equal(result.restored, true);
    assert.equal(result.restoredState, "synthetic-envelope-v1");
    assert.equal(result.restoredPhotoOk, true);
    assert.equal(result.restoredAudioOk, true);
    assert.equal(result.nonEmptyRestoreRejected, true);
    assert.equal(result.conflictState, "pre-existing-synthetic-target");
    assert.equal(result.graphWrite, true);
    assert.equal(result.graphResponseId, "response-001");
    assert.equal(result.graphPhotoLink, "photo-001");
    assert.equal(result.graphAudioLink, "audio-001");
    assert.equal(result.graphReviewLink, "response-001");
    assert.equal(result.graphPhotoOk, true);
    assert.equal(result.graphAudioOk, true);
    assert.deepEqual(result.graphBackupCounts, { state: 1, quarantine: 0, media: 2 });
    assert.equal(result.graphRestoredReviewLink, "response-001");
    assert.equal(result.graphRestoredPhotoOk, true);
    assert.equal(result.graphRestoredAudioOk, true);
    assert.equal(result.transactionAbortObserved, true);
    assert.equal(result.abortState, null);
    assert.equal(result.abortQuarantineCount, 0);
    assert.equal(result.abortStateAfterReopen, null);
    assert.equal(result.abortQuarantineAfterReopenCount, 0);
    assert.equal(result.migrationInterrupted, true);
    assert.equal(result.interruptedSchemaVersion, 1);
    assert.equal(result.interruptedMarker, null);
    assert.equal(result.migratedSchemaVersion, 2);
    assert.equal(result.migrationMarkerStatus, "complete");
  } finally {
    await browser.close();
  }
});
