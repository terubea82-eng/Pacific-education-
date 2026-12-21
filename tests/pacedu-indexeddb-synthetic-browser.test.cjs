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
      await reopened.destroyIsolatedDatabase();
      return {
        first, failedCas, photoOk: photoRead.ok, audioOk: audioRead.ok,
        photoBytes, audioBytes, state: state.raw, afterReopen: afterReopen.raw,
        reopenedPhotoOk: photoAgain.ok, photoSha: photoRead.sha256, audioSha: audioRead.sha256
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
  } finally {
    await browser.close();
  }
});
