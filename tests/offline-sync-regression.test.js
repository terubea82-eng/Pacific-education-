const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadPrototype(initialQueueRaw, initialReviewsRaw) {
  const storage = new Map();
  if (arguments.length && initialQueueRaw !== undefined) storage.set("pacificEducationOfflineProgressQueue", initialQueueRaw);\n  if (arguments.length > 1 && initialReviewsRaw !== undefined) storage.set("pacificEducationOfflineSyncConflictReviews", initialReviewsRaw);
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
      setItem(key, value) { storage.set(key, String(value)); },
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
  const runtimeCode = fs.readFileSync("src/js/pacificEducationOfflineRuntime.js", "utf8");
  const controllerCode = fs.readFileSync("src/js/pacificEducationOfflineSyncController.js", "utf8");
  vm.runInNewContext(runtimeCode, context, { filename: "pacificEducationOfflineRuntime.js" });
  vm.runInNewContext(controllerCode, context, { filename: "pacificEducationOfflineSyncController.js" });
  return { window, storage };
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

test("unreadable offline queue blocks sync inspection and batch construction", () => {
  const malformed = "{broken queue";
  const { window, storage } = loadPrototype(malformed);
  const controller = window.PacificEducationOfflineSyncController;
  const inspection = controller.inspect();
  assert.equal(inspection.ready, false);
  assert.equal(inspection.reason, "OFFLINE_QUEUE_UNREADABLE");
  assert.equal(inspection.requiresManualReview, true);
  assert.equal(inspection.queuePreserved, true);

  const batch = controller.buildSyncBatch();
  assert.equal(batch.success, false);
  assert.equal(batch.reason, "OFFLINE_QUEUE_UNREADABLE");
  assert.equal(batch.queuePreserved, true);
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), malformed);
});

test("sync conflict summary reports unreadable queue instead of zero conflicts", () => {
  const malformed = "{broken queue";
  const { window } = loadPrototype(malformed);
  const summary = window.PacificEducationOfflineSyncController.conflictSummary();
  assert.equal(summary.readable, false);
  assert.equal(summary.count, null);
  assert.equal(summary.requiresManualReview, true);
});

test("unreadable conflict-review storage blocks retry and preserves its raw value", () => {
  const malformed = "{broken review state";
  const { window, storage } = loadPrototype(undefined, malformed);
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ type: "progress", lessonId: "math-review", dayNumber: 4, completed: false });
  runtime.queueProgress({ type: "progress", lessonId: "math-review", dayNumber: 4, completed: true });
  const controller = window.PacificEducationOfflineSyncController;

  const summary = controller.conflictSummary();
  assert.equal(summary.readable, false);
  assert.equal(summary.reviewStoreUnreadable, true);
  assert.equal(summary.requiresManualReview, true);
  assert.equal(controller.inspect().reason, "CONFLICT_REVIEW_STORE_UNREADABLE");
  assert.equal(controller.buildSyncBatch().reason, "CONFLICT_REVIEW_STORE_UNREADABLE");
  assert.equal(controller.markConflictReviewed("progress|math-review|4").success, false);
  assert.equal(controller.clearConflictReview("progress|math-review|4").success, false);
  assert.equal(storage.get("pacificEducationOfflineSyncConflictReviews"), malformed);
});

test("server acknowledgement does not report queue cleared when queue is unreadable", () => {
  const malformed = "{broken queue";
  const { window, storage } = loadPrototype(malformed);
  const result = window.PacificEducationOfflineSyncController.clearAfterServerAcknowledgement(true);
  assert.equal(result.success, false);
  assert.equal(result.cleared, false);
  assert.equal(result.reason, "OFFLINE_QUEUE_UNREADABLE");
  assert.equal(result.queuePreserved, true);
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), malformed);
});
