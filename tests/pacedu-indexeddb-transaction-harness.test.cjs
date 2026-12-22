const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

test("native IndexedDB harness commits metadata and Blob together and rolls both back on abort", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });

  const result = await page.evaluate(async () => {
    const databaseName = "pacedu-indexeddb-harness-smoke";
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(databaseName);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error || new Error("Could not clear smoke-test database"));
      request.onblocked = () => reject(new Error("Smoke-test database deletion was blocked"));
    });

    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        db.createObjectStore("evidenceRecords", { keyPath: "id" });
        db.createObjectStore("evidenceMedia", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open smoke-test database"));
    });

    const transactionDone = transaction => new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve("committed");
      transaction.onabort = () => reject(transaction.error || new Error("transaction aborted"));
      transaction.onerror = () => reject(transaction.error || new Error("transaction failed"));
    });

    const rollback = database.transaction(["evidenceRecords", "evidenceMedia"], "readwrite");
    const rollbackDone = transactionDone(rollback);
    rollback.objectStore("evidenceRecords").put({ id: "rollback-record" });
    rollback.objectStore("evidenceMedia").put({ id: "rollback-media", blob: new Blob(["media"]) });
    rollback.abort();
    let rollbackStatus = "unexpected-commit";
    try { await rollbackDone; } catch (_) { rollbackStatus = "aborted"; }

    const verifyRollback = database.transaction(["evidenceRecords", "evidenceMedia"], "readonly");
    const rollbackRows = await Promise.all([
      new Promise((resolve, reject) => {
        const request = verifyRollback.objectStore("evidenceRecords").get("rollback-record");
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      }),
      new Promise((resolve, reject) => {
        const request = verifyRollback.objectStore("evidenceMedia").get("rollback-media");
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      })
    ]);

    const commit = database.transaction(["evidenceRecords", "evidenceMedia"], "readwrite");
    const commitDone = transactionDone(commit);
    commit.objectStore("evidenceRecords").put({ id: "committed-record", mediaId: "committed-media" });
    commit.objectStore("evidenceMedia").put({ id: "committed-media", blob: new Blob(["pac edu media"], { type: "text/plain" }) });
    const commitStatus = await commitDone;

    const verifyCommit = database.transaction(["evidenceRecords", "evidenceMedia"], "readonly");
    const committed = await Promise.all([
      new Promise((resolve, reject) => {
        const request = verifyCommit.objectStore("evidenceRecords").get("committed-record");
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      }),
      new Promise((resolve, reject) => {
        const request = verifyCommit.objectStore("evidenceMedia").get("committed-media");
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      })
    ]);
    const mediaText = committed[1] && committed[1].blob
      ? await committed[1].blob.text()
      : null;
    database.close();

    return {
      rollbackStatus,
      rollbackRowsAbsent: rollbackRows.every(row => row === null),
      commitStatus,
      metadataPresent: !!committed[0],
      mediaPresent: !!committed[1],
      mediaText
    };
  });

  expect(result).toEqual({
    rollbackStatus: "aborted",
    rollbackRowsAbsent: true,
    commitStatus: "committed",
    metadataPresent: true,
    mediaPresent: true,
    mediaText: "pac edu media"
  });
});
