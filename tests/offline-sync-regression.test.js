const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadPrototype() {
  const storage = new Map();
  const listeners = {};
  const queues = new Map();
  const evidenceStoreCode = fs.readFileSync("src/js/paceduEvidenceStore.js", "utf8");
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
    navigator: { onLine: true, locks: { request(name, options, callback) {
      const previous = queues.get(name) || Promise.resolve();
      const next = previous.then(callback);
      queues.set(name, next.catch(() => {}));
      return next;
    } } },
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
  vm.runInNewContext(evidenceStoreCode, context, { filename: "paceduEvidenceStore.js" });
  vm.runInNewContext(runtimeCode, context, { filename: "pacificEducationOfflineRuntime.js" });
  vm.runInNewContext(controllerCode, context, { filename: "pacificEducationOfflineSyncController.js" });
  return { window, storage };
}

test("offline runtime rejects invalid day numbers", async () => {
  const { window } = loadPrototype();
  const result = await window.PacificEducationOfflineRuntime.queueProgress({
    lessonId: "math-1",
    dayNumber: 0,
    completed: false
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "INVALID_PROTOTYPE_QUEUE_ITEM");
});

test("offline runtime suppresses exact duplicate progress events", async () => {
  const { window } = loadPrototype();
  const item = { type: "progress", lessonId: "math-1", dayNumber: 1, completed: true };
  const first = await window.PacificEducationOfflineRuntime.queueProgress(item);
  const second = await window.PacificEducationOfflineRuntime.queueProgress(item);
  assert.equal(first.success, true);
  assert.equal(second.duplicate, true);
  assert.equal(window.PacificEducationOfflineRuntime.getQueueStatus().count, 1);
});

test("conflicting completion states require manual review before retry", async () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  await runtime.queueProgress({ type: "progress", lessonId: "math-1", dayNumber: 2, completed: false });
  await runtime.queueProgress({ type: "progress", lessonId: "math-1", dayNumber: 2, completed: true });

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

test("requiring review again restores the retry gate without changing queued data", async () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  await runtime.queueProgress({ type: "progress", lessonId: "math-2", dayNumber: 3, completed: false });
  await runtime.queueProgress({ type: "progress", lessonId: "math-2", dayNumber: 3, completed: true });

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

test("corrupt offline queue is quarantined and never shown as an empty queue", async () => {
  const { window, storage } = loadPrototype();
  const key = "pacificEducationOfflineProgressQueue";
  const raw = "{queue-corrupt";
  storage.set(key, raw);
  const queue = window.PacificEducationOfflineRuntime.getQueue();
  assert.equal(queue.available, false);
  assert.equal(queue.queuePreserved, true);
  assert.equal(storage.get(key), raw);
  const saved = await window.PacificEducationOfflineRuntime.queueProgress({ type: "progress", lessonId: "math-9", dayNumber: 9, completed: true });
  assert.equal(saved.success, false);
  assert.equal(storage.get(key), raw);
  const quarantine = [...storage.keys()].find((item) => item.startsWith("paceduEvidenceQuarantineV1:"));
  assert.equal(storage.get(quarantine), raw);
  assert.equal(window.PacificEducationOfflineSyncController.inspect().reason, "EVIDENCE_STORE_CORRUPT");
});

test("concurrent offline progress updates preserve both independent queue entries", async () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const results = await Promise.all([
    runtime.queueProgress({ type: "progress", lessonId: "math-a", dayNumber: 11, completed: true }),
    runtime.queueProgress({ type: "progress", lessonId: "math-b", dayNumber: 12, completed: true })
  ]);
  assert.ok(results.every((result) => result.success));
  const queue = runtime.getQueueStatus();
  assert.equal(queue.available, true);
  assert.equal(queue.count, 2);
  assert.deepEqual(Array.from(queue.items, (item) => item.lessonId).sort(), ["math-a", "math-b"]);
});
