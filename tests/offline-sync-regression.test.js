const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadPrototype() {
  const storage = new Map();
  let failWrites = false;
  const listeners = {};
  const document = {
    readyState: "complete",
    head: { appendChild() {} },
    getElementById() { return null; },
    createElement() {
      return {
        setAttribute() {},
        appendChild() {},
        addEventListener() {},
        style: {},
        textContent: "",
        innerHTML: "",
        hidden: false
      };
    }
  };
  const window = {
    navigator: { onLine: true },
    localStorage: {
      getItem(key) { return storage.has(key) ? storage.get(key) : null; },
      setItem(key, value) { if (failWrites) throw new Error("quota"); storage.set(key, String(value)); },
      removeItem(key) { storage.delete(key); }
    },
    addEventListener(type, fn) {
      (listeners[type] ||= []).push(fn);
    },
    dispatchEvent() { return true; },
    CustomEvent: function(type, init) { this.type = type; this.detail = init && init.detail; },
    document,
    setTimeout,
    clearTimeout
  };
  const context = { window, document, navigator: window.navigator, localStorage: window.localStorage, console, setTimeout, clearTimeout };
  context.globalThis = context;
  const storageCode = fs.readFileSync("src/js/paceduEvidenceStorage.js", "utf8");
  const runtimeCode = fs.readFileSync("src/js/pacificEducationOfflineRuntime.js", "utf8");
  const controllerCode = fs.readFileSync("src/js/pacificEducationOfflineSyncController.js", "utf8");
  vm.runInNewContext(storageCode, context, { filename: "paceduEvidenceStorage.js" });
  vm.runInNewContext(runtimeCode, context, { filename: "pacificEducationOfflineRuntime.js" });
  vm.runInNewContext(controllerCode, context, { filename: "pacificEducationOfflineSyncController.js" });
  return { window, storage, setFailWrites(value) { failWrites = value; } };
}

test("offline runtime rejects invalid day numbers", () => {
  const { window } = loadPrototype();
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    lessonId: "math-1",
    dayNumber: 0,
    completed: false
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "INVALID_PROTOTYPE_QUEUE_ITEM");
});

test("offline runtime suppresses exact duplicate progress events", () => {
  const { window } = loadPrototype();
  const item = { type: "progress", lessonId: "math-1", dayNumber: 1, completed: true };
  const first = window.PacificEducationOfflineRuntime.queueProgress(item);
  const second = window.PacificEducationOfflineRuntime.queueProgress(item);
  assert.equal(first.success, true);
  assert.equal(second.duplicate, true);
  assert.equal(window.PacificEducationOfflineRuntime.getQueueStatus().count, 1);
});

test("conflicting completion states require manual review before retry", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ type: "progress", lessonId: "math-1", dayNumber: 2, completed: false });
  runtime.queueProgress({ type: "progress", lessonId: "math-1", dayNumber: 2, completed: true });

  const summary = window.PacificEducationOfflineSyncController.conflictSummary();
  assert.equal(summary.count, 1);
  assert.equal(summary.pendingCount, 1);
  assert.equal(summary.requiresManualReview, true);

  const blocked = window.PacificEducationOfflineSyncController.canRetrySync(0);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reason, "MANUAL_CONFLICT_REVIEW_REQUIRED");

  const review = window.PacificEducationOfflineSyncController.markConflictReviewed(summary.conflicts[0].key);
  assert.equal(review.success, true);

  const afterReview = window.PacificEducationOfflineSyncController.conflictSummary();
  assert.equal(afterReview.pendingCount, 0);
  assert.equal(afterReview.requiresManualReview, false);

  const retry = window.PacificEducationOfflineSyncController.canRetrySync(0);
  assert.equal(retry.allowed, true);

  assert.equal(runtime.getQueueStatus().count, 2);
});

test("requiring review again restores the retry gate without changing queued data", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ type: "progress", lessonId: "math-2", dayNumber: 3, completed: false });
  runtime.queueProgress({ type: "progress", lessonId: "math-2", dayNumber: 3, completed: true });

  const summary = window.PacificEducationOfflineSyncController.conflictSummary();
  const key = summary.conflicts[0].key;
  window.PacificEducationOfflineSyncController.markConflictReviewed(key);
  const before = runtime.getQueueStatus().items;

  const reset = window.PacificEducationOfflineSyncController.clearConflictReview(key);
  assert.equal(reset.success, true);

  const after = runtime.getQueueStatus().items;
  assert.deepEqual(after, before);
  assert.equal(window.PacificEducationOfflineSyncController.canRetrySync(0).reason, "MANUAL_CONFLICT_REVIEW_REQUIRED");
});

test("offline state blocks retry even after conflicts are reviewed", () => {
  const { window } = loadPrototype();
  window.navigator.onLine = false;
  const result = window.PacificEducationOfflineSyncController.canRetrySync(0);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, "OFFLINE");
});

test("malformed offline queue is preserved and new queue writes fail closed", () => {
  const { window, storage } = loadPrototype();
  const raw = "{damaged offline queue";
  storage.set("pacificEducationOfflineProgressQueue", raw);
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    type: "progress", lessonId: "math-corrupt", dayNumber: 4, completed: true
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "QUEUE_READ_FAILED_PRESERVED");
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), raw);
  assert.equal(window.PacificEducationOfflineRuntime.getQueue().available, false);
  const controller = window.PacificEducationOfflineSyncController;
  assert.equal(controller.inspect().ready, false);
  assert.equal(controller.inspect().reason, "QUEUE_READ_FAILED_PRESERVED");
  assert.equal(controller.buildSyncBatch().success, false);
  assert.equal(controller.canRetrySync(0).allowed, false);
  assert.equal(controller.attemptSync().queuePreserved, true);
});

test("offline queue storage quota failure does not claim that progress was queued", () => {
  const { window, storage, setFailWrites } = loadPrototype();
  setFailWrites(true);
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    type: "progress", lessonId: "math-quota", dayNumber: 5, completed: true
  });
  assert.equal(result.success, false);
  assert.equal(storage.has("pacificEducationOfflineProgressQueue"), false);
});

test("offline queue retains more than the former evidence limits", () => {
  const { window } = loadPrototype();
  for (let index = 0; index < 501; index += 1) {
    const result = window.PacificEducationOfflineRuntime.queueProgress({
      type: "progress", lessonId: "math-" + index, dayNumber: (index % 365) + 1, completed: true
    });
    assert.equal(result.success, true);
  }
  assert.equal(window.PacificEducationOfflineRuntime.getQueueStatus().count, 501);
});



test("service worker precaches the exact versioned evidence scripts used by the entry page", () => {
  const entry = fs.readFileSync("src/index.html", "utf8");
  const worker = fs.readFileSync("service-worker.js", "utf8");
  const scriptSources = Array.from(entry.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi), match => match[1]);
  const coreAssets = worker.match(/const CORE_ASSETS=\[([\s\S]*?)\];/);
  assert.ok(coreAssets, "service worker core asset manifest must exist");
  const precached = Array.from(coreAssets[1].matchAll(/["']([^"']+)["']/g), match => match[1]);
  const required = [
    "js/paceduEvidenceStorage.js?v=20261219-evidence-storage-v2",
    "js/pacificEducationOfflineRuntime.js?v=20261219-evidence-storage-v2",
    "js/pacificEducationOfflineSyncController.js?v=20261219-evidence-storage-v2",
    "js/pacificEducationLearnerActivityRuntime.js?v=20261219-evidence-storage-v3",
    "js/pacificEducationCameraEvidence.js?v=20261219-evidence-storage-v3"
  ];
  for (const source of required) {
    assert.ok(scriptSources.includes(source), "entry page must load " + source);
    const expectedUrl = "/Pacific-education-/src/" + source;
    assert.ok(precached.includes(expectedUrl), "service worker must precache exact URL " + expectedUrl);
  }
  assert.match(worker, /const CACHE_NAME="pacific-education-shell-v41";/, "cache version must change when core assets change");
});

test("application entry loads evidence storage, offline runtime, and sync controller before consumers", () => {
  const entry = fs.readFileSync("src/index.html", "utf8");
  const scriptSources = Array.from(entry.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi), match => match[1]);
  const position = source => scriptSources.indexOf(source);
  const evidence = position("js/paceduEvidenceStorage.js?v=20261219-evidence-storage-v2");
  const runtime = position("js/pacificEducationOfflineRuntime.js?v=20261219-evidence-storage-v2");
  const controller = position("js/pacificEducationOfflineSyncController.js?v=20261219-evidence-storage-v2");
  const learner = scriptSources.findIndex(source => source.startsWith("js/pacificEducationLearnerActivityRuntime.js"));
  const camera = scriptSources.findIndex(source => source.startsWith("js/pacificEducationCameraEvidence.js"));
  assert.notEqual(evidence, -1, "shared evidence storage must be loaded");
  assert.notEqual(runtime, -1, "offline runtime must be loaded by the application entry");
  assert.notEqual(controller, -1, "offline sync controller must be loaded by the application entry");
  assert.ok(evidence < runtime, "evidence storage must load before the offline runtime");
  assert.ok(runtime < controller, "offline runtime must load before its controller");
  assert.ok(controller < learner, "offline controller must load before learner activity consumers");
  assert.ok(controller < camera, "offline controller must load before camera evidence consumers");
  assert.ok(position("js/pacificEducationSingleNarratorVoiceGuard.js?v=20261012-single-narrator") <
    position("js/pacificEducationMandatoryVoiceNavigation.js?v=20261005-userbox-nextvoice"),
    "protected voice guard/navigation order must remain intact");
});
