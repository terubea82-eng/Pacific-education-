const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

async function loadStore(page) {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase("pacedu-evidence");
    request.onsuccess = resolve;
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Evidence database deletion blocked"));
  }));
  await page.addScriptTag({ path: "src/js/pacificEducationEvidenceStore.js" });
}

test("media attachment atomically updates the evidence manifest and verifies the stored Blob", async ({ page }) => {
  await loadStore(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    await store.appendEvidence({
      recordId: "learner-record-1",
      eventId: "learner-event-1",
      recordType: "learner-response",
      sourceFeature: "activity",
      payload: { response: "My answer" },
      provenance: { source: "browser-test" }
    }, []);
    const blob = new Blob(["photo-bytes"], { type: "image/jpeg" });
    const attached = await store.appendEvidenceMedia("learner-record-1", 1, [{
      mediaId: "learner-photo-1",
      mediaType: "photo",
      blob
    }]);
    const record = await store.getEvidence("learner-record-1");
    const media = await store.getEvidenceMedia("learner-photo-1");
    store.close();
    return {
      attached,
      revision: record.revision,
      mediaIds: record.mediaIds,
      storedByteLength: media.byteLength,
      storedMimeType: media.mimeType,
      checksum: media.checksum,
      storedText: await media.blob.text()
    };
  });
  expect(result.attached.status).toBe("updated");
  expect(result.attached.revision).toBe(2);
  expect(result.revision).toBe(2);
  expect(result.mediaIds).toEqual(["learner-photo-1"]);
  expect(result.storedByteLength).toBe(11);
  expect(result.storedMimeType).toBe("image/jpeg");
  expect(result.checksum).toMatch(/^[a-f0-9]{64}$/);
  expect(result.storedText).toBe("photo-bytes");
});

test("stale concurrent media attachment is rejected without partial media writes", async ({ page }) => {
  await loadStore(page);
  const result = await page.evaluate(async () => {
    const store = window.PacificEducationEvidenceStore.create();
    await store.appendEvidence({
      recordId: "learner-record-2",
      eventId: "learner-event-2",
      recordType: "learner-response",
      sourceFeature: "activity",
      payload: { response: "Another answer" },
      provenance: { source: "browser-test" }
    }, []);
    await store.appendEvidenceMedia("learner-record-2", 1, [{
      mediaId: "learner-photo-2a",
      mediaType: "photo",
      blob: new Blob(["first"], { type: "image/jpeg" })
    }]);
    let conflict = null;
    try {
      await store.appendEvidenceMedia("learner-record-2", 1, [{
        mediaId: "learner-photo-2b",
        mediaType: "photo",
        blob: new Blob(["second"], { type: "image/jpeg" })
      }]);
    } catch (error) { conflict = error.code; }
    const record = await store.getEvidence("learner-record-2");
    const second = await store.getEvidenceMedia("learner-photo-2b");
    store.close();
    return { conflict, revision: record.revision, mediaIds: record.mediaIds, secondExists: !!second };
  });
  expect(result).toEqual({
    conflict: "REVISION_CONFLICT",
    revision: 2,
    mediaIds: ["learner-photo-2a"],
    secondExists: false
  });
});
