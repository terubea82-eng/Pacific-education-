const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadPrototype() {
  const storage = new Map();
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
      removeItem(key) { storage.delete(key); },
      get length() { return storage.size; },
      key(index) { return Array.from(storage.keys())[index] || null; }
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

test("malformed offline queue is preserved and all queue mutations fail closed", () => {
  const { window, storage } = loadPrototype();
  const raw = "{broken offline queue";
  storage.set("pacificEducationOfflineProgressQueue", raw);
  const runtime = window.PacificEducationOfflineRuntime;
  const before = storage.get("pacificEducationOfflineProgressQueue");
  const queued = runtime.queueProgress({ type: "progress", lessonId: "math-9", dayNumber: 9, completed: true });
  const cleared = runtime.clearQueue();
  const state = runtime.getQueue();
  assert.equal(queued.success, false);
  assert.equal(queued.reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(cleared.success, false);
  assert.equal(cleared.reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(state.storageError, "QUEUE_STORAGE_CORRUPT");
  assert.equal(window.PacificEducationOfflineSyncController.inspect().reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(window.PacificEducationOfflineSyncController.canRetrySync(0).reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(window.PacificEducationOfflineSyncController.buildSyncBatch().reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), before);
});


test("offline queue appends independent event keys without rewriting the shared legacy array", () => {
  const { window, storage } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const legacy = JSON.stringify([{ type: "progress", lessonId: "legacy-1", dayNumber: 1, completed: true, queuedAt: "2026-01-01T00:00:00.000Z" }]);
  storage.set("pacificEducationOfflineProgressQueue", legacy);
  const first = runtime.queueProgress({ type: "progress", lessonId: "math-10", dayNumber: 10, completed: true });
  const second = runtime.queueProgress({ type: "progress", lessonId: "math-11", dayNumber: 11, completed: false });
  assert.equal(first.success, true);
  assert.equal(second.success, true);
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), legacy);
  assert.equal(runtime.getQueueStatus().count, 3);
  assert.equal(Array.from(storage.keys()).filter(key => key.startsWith("pacificEducationOfflineProgressQueue:item:")).length, 2);
});

test("offline queue preserves distinct concurrent additions as separate atomic keys", () => {
  const { window, storage } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const first = runtime.queueProgress({ type: "progress", lessonId: "math-a", dayNumber: 20, completed: true });
  const second = runtime.queueProgress({ type: "progress", lessonId: "math-b", dayNumber: 21, completed: true });
  const third = runtime.queueProgress({ type: "lesson_completion", lessonId: "reading-c", dayNumber: 22, completed: true });
  assert.equal(first.success, true);
  assert.equal(second.success, true);
  assert.equal(third.success, true);
  assert.equal(runtime.getQueueStatus().count, 3);
  assert.equal(Array.from(storage.keys()).filter(key => key.startsWith("pacificEducationOfflineProgressQueue:item:")).length, 3);
});

test("non-array legacy queue remains byte-for-byte preserved and blocks append", () => {
  const { window, storage } = loadPrototype();
  const raw = JSON.stringify({ unexpected: "shape" });
  storage.set("pacificEducationOfflineProgressQueue", raw);
  const result = window.PacificEducationOfflineRuntime.queueProgress({ type: "progress", lessonId: "math-12", dayNumber: 12, completed: true });
  assert.equal(result.success, false);
  assert.equal(result.reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), raw);
  assert.equal(storage.size, 1);
});

test("failed atomic queue item write reports failure and leaves existing entries intact", () => {
  const { window, storage } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const first = runtime.queueProgress({ type: "progress", lessonId: "math-safe", dayNumber: 23, completed: true });
  assert.equal(first.success, true);
  const before = runtime.getQueueStatus().items;
  const originalSet = window.localStorage.setItem;
  window.localStorage.setItem = function(key, value) {
    if (key.indexOf("pacificEducationOfflineProgressQueue:item:") === 0 && key.indexOf("math-fail") >= 0) throw new Error("quota");
    return originalSet.call(this, key, value);
  };
  const failed = runtime.queueProgress({ type: "progress", lessonId: "math-fail", dayNumber: 24, completed: true });
  assert.equal(failed.success, false);
  assert.equal(failed.reason, "QUEUE_WRITE_FAILED");
  assert.deepEqual(runtime.getQueueStatus().items, before);
});


test("corrupt append-only queue entry blocks reads and writes without deleting its raw bytes", () => {
  const { window, storage } = loadPrototype();
  const key = "pacificEducationOfflineProgressQueue:item:progress|bad-entry|25|1";
  const raw = "{malformed queue item";
  storage.set(key, raw);
  const runtime = window.PacificEducationOfflineRuntime;
  const read = runtime.getQueue();
  const write = runtime.queueProgress({ type: "progress", lessonId: "math-26", dayNumber: 26, completed: true });
  assert.equal(read.storageError, "QUEUE_STORAGE_CORRUPT");
  assert.equal(window.PacificEducationOfflineSyncController.inspect().reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(window.PacificEducationOfflineSyncController.buildSyncBatch().reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(write.success, false);
  assert.equal(write.reason, "QUEUE_STORAGE_CORRUPT");
  assert.equal(storage.get(key), raw);
  assert.equal(storage.has("pacificEducationOfflineProgressQueue:item:progress|math-26|26|1"), false);
});


test("unverifiable boolean server acknowledgement cannot delete queued progress", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ type: "progress", lessonId: "math-ack", dayNumber: 30, completed: true });
  const before = runtime.getQueueStatus().items;
  const result = window.PacificEducationOfflineSyncController.clearAfterServerAcknowledgement(true);
  assert.equal(result.success, false);
  assert.equal(result.reason, "SERVER_SYNC_NOT_CONFIGURED");
  assert.equal(result.queuePreserved, true);
  assert.deepEqual(runtime.getQueueStatus().items, before);
});

test("missing server acknowledgement leaves queued progress untouched", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ type: "progress", lessonId: "math-no-ack", dayNumber: 31, completed: false });
  const before = runtime.getQueueStatus().items;
  const result = window.PacificEducationOfflineSyncController.clearAfterServerAcknowledgement(false);
  assert.equal(result.success, false);
  assert.equal(result.reason, "VERIFIABLE_SERVER_ACKNOWLEDGEMENT_REQUIRED");
  assert.equal(result.queuePreserved, true);
  assert.deepEqual(runtime.getQueueStatus().items, before);
});


test("dashboard lesson completion uses an accepted offline queue event type", () => {
  const dashboardSource = fs.readFileSync("js/dashboards.js", "utf8");
  const call = dashboardSource.match(/offlineRuntime\.queueProgress\(\s*\{\s*type:\s*"([^"]+)"/);
  assert.ok(call, "dashboard must submit its lesson completion event to the offline queue");

  const { window } = loadPrototype();
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    type: call[1],
    lessonId: "day-7",
    dayNumber: 7,
    completed: true
  });
  assert.equal(result.success, true, "dashboard event type must be accepted by the offline queue");
  assert.equal(window.PacificEducationOfflineRuntime.getQueueStatus().count, 1);
});
