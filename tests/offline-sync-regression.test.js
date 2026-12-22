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

test("offline runtime requires a durable event ID at capture", () => {
  const { window, storage } = loadPrototype();
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    type: "progress", lessonId: "math-missing-id", dayNumber: 9, completed: true
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "DURABLE_EVENT_ID_REQUIRED");
  assert.equal(result.queuePreserved, true);
  assert.equal(storage.has("pacificEducationOfflineProgressQueue"), false);
});

test("offline runtime suppresses exact duplicate progress events", () => {
  const { window } = loadPrototype();
  const item = { type: "progress", lessonId: "math-1", dayNumber: 1, completed: true, eventId: "duplicate-event-001" };
  const first = window.PacificEducationOfflineRuntime.queueProgress(item);
  const second = window.PacificEducationOfflineRuntime.queueProgress(item);
  assert.equal(first.success, true);
  assert.equal(second.duplicate, true);
  assert.equal(window.PacificEducationOfflineRuntime.getQueueStatus().count, 1);
});

test("conflicting completion states require manual review before retry", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ type: "progress", lessonId: "math-1", dayNumber: 2, completed: false, eventId: "conflict-event-001" });
  runtime.queueProgress({ type: "progress", lessonId: "math-1", dayNumber: 2, completed: true, eventId: "conflict-event-002" });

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
  runtime.queueProgress({ type: "progress", lessonId: "math-2", dayNumber: 3, completed: false, eventId: "conflict-event-003" });
  runtime.queueProgress({ type: "progress", lessonId: "math-2", dayNumber: 3, completed: true, eventId: "conflict-event-004" });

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


test("offline queue keeps the same lesson event separate for different learners and preserves context", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const first = runtime.queueProgress({
    type: "progress", lessonId: "math-1", dayNumber: 1, completed: true,
    learnerId: "learner-a", classId: "class-5", subjectId: "mathematics",
    term: "term-1", academicYear: "2027", calendarVersion: "fiji-2027",
    activityId: "activity-1", eventId: "event-a"
  });
  const second = runtime.queueProgress({
    type: "progress", lessonId: "math-1", dayNumber: 1, completed: true,
    learnerId: "learner-b", classId: "class-5", subjectId: "mathematics",
    term: "term-1", academicYear: "2027", calendarVersion: "fiji-2027",
    activityId: "activity-1", eventId: "event-b"
  });
  assert.equal(first.success, true);
  assert.equal(second.success, true);
  assert.equal(second.duplicate, false);
  assert.equal(runtime.getQueueStatus().count, 2);
  assert.deepEqual(
    Array.from(runtime.getQueueStatus().items, item => item.learnerId).sort(),
    ["learner-a", "learner-b"]
  );
});

test("offline queue treats a repeated durable event ID with identical payload as an idempotent retry", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const item = {
    type: "progress", lessonId: "math-idempotent", dayNumber: 7, completed: true,
    learnerId: "synthetic-learner", eventId: "stable-global-event-007"
  };
  const first = runtime.queueProgress(item);
  const retry = runtime.queueProgress(item);
  assert.equal(first.success, true);
  assert.equal(retry.success, true);
  assert.equal(retry.duplicate, true);
  assert.equal(runtime.getQueueStatus().count, 1);
});

test("offline queue rejects reuse of a durable event ID with a different payload", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const first = runtime.queueProgress({
    type: "progress", lessonId: "math-id-conflict", dayNumber: 8, completed: true,
    learnerId: "synthetic-learner", eventId: "stable-global-event-008"
  });
  const before = runtime.getQueueStatus().items;
  const conflict = runtime.queueProgress({
    type: "progress", lessonId: "math-id-conflict", dayNumber: 8, completed: false,
    learnerId: "synthetic-learner", eventId: "stable-global-event-008"
  });
  assert.equal(first.success, true);
  assert.equal(conflict.success, false);
  assert.equal(conflict.reason, "EVENT_ID_CONFLICT");
  assert.equal(conflict.queuePreserved, true);
  assert.deepEqual(runtime.getQueueStatus().items, before);
});

test("offline queue refuses malformed stored JSON without overwriting the original evidence", () => {
  const { window, storage } = loadPrototype();
  const malformed = '{"unfinished":';
  storage.set("pacificEducationOfflineProgressQueue", malformed);
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    type: "progress", lessonId: "math-1", dayNumber: 1, completed: true,
    learnerId: "learner-a", eventId: "event-a"
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "STORAGE_DATA_INVALID");
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), malformed);
});

test("offline queue rejects malformed array entries without overwriting original evidence", () => {
  const malformedEntries = [null, 7, "legacy-string", { type: "unknown", lessonId: "math-1", dayNumber: 1, completed: true, queuedAt: "2026-12-16T00:00:00.000Z" }];
  for (const entry of malformedEntries) {
    const { window, storage } = loadPrototype();
    const raw = JSON.stringify([entry]);
    storage.set("pacificEducationOfflineProgressQueue", raw);
    const result = window.PacificEducationOfflineRuntime.queueProgress({
      type: "progress", lessonId: "math-1", dayNumber: 1, completed: true,
      learnerId: "synthetic-learner", eventId: "synthetic-new-event"
    });
    assert.equal(result.success, false);
    assert.equal(result.reason, "STORAGE_RECORD_INVALID");
    assert.equal(window.PacificEducationOfflineRuntime.getQueueStatus().success, false);
    assert.equal(storage.get("pacificEducationOfflineProgressQueue"), raw);
  }
});

test("offline queue reports a storage write failure without claiming persistence", () => {
  const { window } = loadPrototype();
  window.localStorage.setItem = function() { throw new Error("quota exceeded"); };
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    type: "progress", lessonId: "math-1", dayNumber: 1, completed: true,
    learnerId: "learner-a", eventId: "event-a"
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "STORAGE_WRITE_FAILED");
});


test("unreadable offline queue blocks conflict review, batch creation and retry", () => {
  const { window, storage } = loadPrototype();
  const malformed = '{"unfinished":';
  storage.set("pacificEducationOfflineProgressQueue", malformed);
  const controller = window.PacificEducationOfflineSyncController;
  const summary = controller.conflictSummary();
  assert.equal(summary.success, false);
  assert.equal(summary.reason, "STORAGE_DATA_INVALID");
  assert.equal(controller.buildSyncBatch().success, false);
  assert.equal(controller.canRetrySync(0).allowed, false);
  assert.equal(controller.canRetrySync(0).reason, "STORAGE_DATA_INVALID");
  assert.equal(storage.get("pacificEducationOfflineProgressQueue"), malformed);
});

test("offline queue read exception blocks sync rather than treating evidence as empty", () => {
  const { window } = loadPrototype();
  window.localStorage.getItem = function() { throw new Error("storage unavailable"); };
  const controller = window.PacificEducationOfflineSyncController;
  assert.equal(controller.conflictSummary().success, false);
  assert.equal(controller.buildSyncBatch().success, false);
  assert.equal(controller.canRetrySync(0).allowed, false);
  assert.equal(controller.canRetrySync(0).reason, "STORAGE_READ_FAILED");
});


test("bare acknowledgement cannot clear queued evidence while server sync is unconfigured", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({
    type: "progress", lessonId: "math-ack", dayNumber: 4, completed: true,
    learnerId: "synthetic-learner", eventId: "synthetic-event-ack"
  });
  const before = runtime.getQueueStatus().count;
  const result = window.PacificEducationOfflineSyncController.clearAfterServerAcknowledgement(true);
  assert.equal(result.success, false);
  assert.equal(result.reason, "SERVER_SYNC_NOT_CONFIGURED");
  assert.equal(result.cleared, false);
  assert.equal(result.queuePreserved, true);
  assert.equal(runtime.getQueueStatus().count, before);
});


function loadPrototypeReset(core) {
  const document = {
    readyState: "loading",
    addEventListener() {}
  };
  const window = {
    PacificEducationCore: core,
    addEventListener() {},
    dispatchEvent() { return true; }
  };
  const context = {
    window,
    document,
    navigator: {},
    localStorage: {
      removeItem() {},
      getItem() { return null; },
      setItem() {}
    },
    Promise,
    CustomEvent: function(type, init) { this.type = type; this.detail = init && init.detail; }
  };
  context.globalThis = context;
  const code = fs.readFileSync("src/js/pacificEducationPrototypeTestSessionReset.js", "utf8");
  vm.runInNewContext(code, context, { filename: "pacificEducationPrototypeTestSessionReset.js" });
  return window.PacificEducationPrototypeTestSessionReset;
}

test("prototype reset fails closed when authorization capability is missing", async () => {
  let resetCalls = 0;
  const reset = loadPrototypeReset({
    resetPrototypeProgress() { resetCalls += 1; return true; }
  });
  const result = await reset.reset();
  assert.equal(result.success, false);
  assert.equal(result.reason, "PROTOTYPE_AUTHORIZATION_UNAVAILABLE");
  assert.equal(resetCalls, 0);
});

test("prototype reset fails closed when authorization check throws", async () => {
  let resetCalls = 0;
  const reset = loadPrototypeReset({
    isAuthorized() { throw new Error("authorization unavailable"); },
    resetPrototypeProgress() { resetCalls += 1; return true; }
  });
  const result = await reset.reset();
  assert.equal(result.success, false);
  assert.equal(result.reason, "PROTOTYPE_AUTHORIZATION_CHECK_FAILED");
  assert.equal(resetCalls, 0);
});

test("prototype reset fails closed when authorization is false", async () => {
  let resetCalls = 0;
  const reset = loadPrototypeReset({
    isAuthorized() { return false; },
    resetPrototypeProgress() { resetCalls += 1; return true; }
  });
  const result = await reset.reset();
  assert.equal(result.success, false);
  assert.equal(result.reason, "PROTOTYPE_AUTHORIZATION_REQUIRED");
  assert.equal(resetCalls, 0);
});


// Seed a pre-existing legacy row directly: new queueProgress() calls now require eventId.
test("sync batch refuses to invent an event ID for legacy queued evidence", () => {
  const { window, storage } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  storage.set("pacificEducationOfflineProgressQueue", JSON.stringify([{
    type: "progress",
    lessonId: "math-legacy",
    dayNumber: 5,
    completed: true,
    learnerId: "synthetic-learner",
    queuedAt: "2026-12-16T00:00:00.000Z"
  }]));
  const batch = window.PacificEducationOfflineSyncController.buildSyncBatch();
  assert.equal(batch.success, false);
  assert.equal(batch.reason, "DURABLE_EVENT_ID_REQUIRED");
  assert.equal(batch.queuePreserved, true);
  assert.equal(runtime.getQueueStatus().count, 1);
});

test("sync batch preserves a persisted event ID without deriving a replacement", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({
    type: "progress",
    lessonId: "math-stable",
    dayNumber: 6,
    completed: true,
    learnerId: "synthetic-learner",
    eventId: "stable-event-006"
  });
  const batch = window.PacificEducationOfflineSyncController.buildSyncBatch();
  assert.equal(batch.success, true);
  assert.equal(batch.items[0].eventId, "stable-event-006");
});


test("offline runtime accepts the lesson-completed event emitted by the dashboard", () => {
  const { window } = loadPrototype();
  const result = window.PacificEducationOfflineRuntime.queueProgress({
    type: "lesson-completed",
    lessonId: "day-12",
    dayNumber: 12,
    completed: true,
    eventId: "dashboard-event-012"
  });
  assert.equal(result.success, true);
  assert.equal(result.queued.type, "lesson-completed");
  assert.equal(window.PacificEducationOfflineRuntime.getQueueStatus().count, 1);
});
