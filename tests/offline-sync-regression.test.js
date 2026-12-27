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
  const call = dashboardSource.match(/offlineRuntime\.queueProgress\(\s*\{\s*(?:eventId:\s*[^,]+,\s*)?type:\s*"([^"]+)"/);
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


test("distinct event IDs preserve separate attempts with identical lesson metadata", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const first = runtime.queueProgress({ eventId: "attempt-001", type: "lesson_completion", lessonId: "day-4", dayNumber: 4, completed: true });
  const second = runtime.queueProgress({ eventId: "attempt-002", type: "lesson_completion", lessonId: "day-4", dayNumber: 4, completed: true });
  assert.equal(first.success, true);
  assert.equal(second.success, true);
  assert.equal(runtime.getQueueStatus().count, 2);
  assert.deepEqual(Array.from(runtime.getQueueStatus().items, item => item.eventId).sort(), ["attempt-001", "attempt-002"]);
});

test("retry with the same event ID is idempotent and retains the original record", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const input = { eventId: "attempt-retry-001", type: "lesson_completion", lessonId: "day-5", dayNumber: 5, completed: true };
  const first = runtime.queueProgress(input);
  const retry = runtime.queueProgress(input);
  assert.equal(first.success, true);
  assert.equal(retry.success, true);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.queued.eventId, "attempt-retry-001");
  assert.equal(runtime.getQueueStatus().count, 1);
});

test("reusing an event ID with a different payload fails without overwriting", () => {
  const { window, storage } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const first = runtime.queueProgress({ eventId: "attempt-collision-001", type: "lesson_completion", lessonId: "day-6", dayNumber: 6, completed: true });
  const before = runtime.getQueueStatus().items;
  const collision = runtime.queueProgress({ eventId: "attempt-collision-001", type: "lesson_completion", lessonId: "day-7", dayNumber: 7, completed: true });
  assert.equal(first.success, true);
  assert.equal(collision.success, false);
  assert.equal(collision.reason, "EVENT_ID_PAYLOAD_CONFLICT");
  assert.deepEqual(runtime.getQueueStatus().items, before);
  assert.equal(storage.has("pacificEducationOfflineProgressQueue:item:event:attempt-collision-001"), true);
});

test("sync batch reuses the persisted event ID rather than recomputing a payload hash", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ eventId: "stable-server-id-001", type: "lesson_completion", lessonId: "day-8", dayNumber: 8, completed: true });
  const batch = window.PacificEducationOfflineSyncController.buildSyncBatch();
  assert.equal(batch.success, true);
  assert.equal(batch.items[0].eventId, "stable-server-id-001");
});


test("dashboard offline completion handoff uses the Core completion ID and reuses existing history records", () => {
  const dashboardSource = fs.readFileSync("js/dashboards.js", "utf8");
  const duplicateHelper = dashboardSource.match(/function currentLessonAlreadyCompleted\(day\) \{[\s\S]*?\n    \}/);
  assert.ok(duplicateHelper, "existing Core completion lookup must remain present");
  assert.match(duplicateHelper[0], /return entry;/);
  assert.match(duplicateHelper[0], /return null;/);
  assert.match(dashboardSource, /let completionResult =\s*currentLessonAlreadyCompleted\(\s*currentDay\s*\)/);
  assert.match(dashboardSource, /eventId:\s*completionResult\.completionId/);
  assert.match(dashboardSource, /typeof completionResult\.completionId === "string"/);
  assert.match(dashboardSource, /stable Core completion ID unavailable; offline queue handoff skipped/);
});

test("dashboard completion helper preserves the Core completion record instead of reducing it to a boolean", () => {
  const dashboardSource = fs.readFileSync("js/dashboards.js", "utf8");
  const helper = dashboardSource.match(/function recordCurrentLessonCompletion\([\s\S]*?\n    \}\n\n    \/\* =====================================================\n       ADVANCE TO NEXT LESSON/);
  assert.ok(helper, "Core completion adapter must remain present");
  assert.match(helper[0], /return core\.recordLessonCompletion\(\s*completionData\s*\) \|\| false/);
});


function syntheticIdentity(overrides = {}) {
  return {
    schemaVersion: 1,
    calendarVersion: "pacedu-115-v1",
    academicYearId: "AY-synthetic-2027",
    termId: "term-1",
    dayOfTerm: 1,
    instructionalDayNumber: 1,
    classId: "class-synthetic-A",
    studentId: "student-synthetic-A",
    subjectId: "subject-synthetic-math",
    activityId: "activity-synthetic-001",
    ...overrides
  };
}

test("identity-scoped queue preserves the complete envelope in storage and sync batches", () => {
  const { window } = loadPrototype();
  const identity = syntheticIdentity();
  const queued = window.PacificEducationOfflineRuntime.queueProgress({
    eventId: "evt-synthetic-a",
    type: "lesson_completion",
    lessonId: "day-1",
    dayNumber: 1,
    completed: true,
    ...identity
  });
  assert.equal(queued.success, true);
  const batch = window.PacificEducationOfflineSyncController.buildSyncBatch();
  assert.equal(batch.success, true);
  for (const [key, value] of Object.entries(identity)) assert.equal(batch.items[0][key], value, key);
});

test("different learners with otherwise identical progress do not conflict or deduplicate", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const a = runtime.queueProgress({
    eventId: "evt-learner-a", type: "lesson_completion", lessonId: "day-1", dayNumber: 1, completed: true,
    ...syntheticIdentity({ studentId: "student-synthetic-A" })
  });
  const b = runtime.queueProgress({
    eventId: "evt-learner-b", type: "lesson_completion", lessonId: "day-1", dayNumber: 1, completed: false,
    ...syntheticIdentity({ studentId: "student-synthetic-B" })
  });
  assert.equal(a.success, true);
  assert.equal(b.success, true);
  assert.equal(runtime.getQueueStatus().count, 2);
  assert.equal(window.PacificEducationOfflineSyncController.conflictSummary().count, 0);
});

test("contradictory outcomes in the same complete learner scope require review", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const identity = syntheticIdentity();
  runtime.queueProgress({ eventId: "evt-scope-false", type: "lesson_completion", lessonId: "day-1", dayNumber: 1, completed: false, ...identity });
  runtime.queueProgress({ eventId: "evt-scope-true", type: "lesson_completion", lessonId: "day-1", dayNumber: 1, completed: true, ...identity });
  const summary = window.PacificEducationOfflineSyncController.conflictSummary();
  assert.equal(summary.count, 1);
  assert.equal(summary.pendingCount, 1);
});

test("partial identity envelopes fail closed without changing existing legacy entries", () => {
  const { window, storage } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  const legacy = runtime.queueProgress({ type: "progress", lessonId: "legacy-day-1", dayNumber: 1, completed: true });
  assert.equal(legacy.success, true);
  const before = runtime.getQueueStatus().items;
  const partial = runtime.queueProgress({
    eventId: "evt-partial", type: "lesson_completion", lessonId: "day-1", dayNumber: 1, completed: true,
    studentId: "student-synthetic-A", classId: "class-synthetic-A"
  });
  assert.equal(partial.success, false);
  assert.equal(partial.reason, "INVALID_IDENTITY_ENVELOPE");
  assert.deepEqual(runtime.getQueueStatus().items, before);
  assert.equal(storage.size, 1);
});

test("legacy and identity-scoped records do not generate cross-scope conflicts", () => {
  const { window } = loadPrototype();
  const runtime = window.PacificEducationOfflineRuntime;
  runtime.queueProgress({ type: "progress", lessonId: "day-1", dayNumber: 1, completed: false });
  runtime.queueProgress({
    eventId: "evt-scoped", type: "progress", lessonId: "day-1", dayNumber: 1, completed: true,
    ...syntheticIdentity()
  });
  assert.equal(window.PacificEducationOfflineSyncController.conflictSummary().count, 0);
});
