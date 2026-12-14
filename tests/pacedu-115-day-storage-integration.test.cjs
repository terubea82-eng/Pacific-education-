const test = require("node:test");
const assert = require("node:assert/strict");
const compatibility = require("../src/js/pacedu115DayCompatibility.js");

function fixtureStorage(values) {
  const reads = [];
  const writes = [];
  return {
    reads,
    writes,
    getItem(key) { reads.push(key); return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; },
    setItem(key, value) { writes.push([key, value]); values[key] = value; },
    removeItem(key) { writes.push(["REMOVE", key]); delete values[key]; }
  };
}

function newEvent(overrides = {}) {
  return {
    eventId: "evt-fixture-001", schemaVersion: 1, calendarVersion: "pacedu-115-v1",
    academicYearId: "school-year-explicit-fixture", termId: "Term 1", dayOfTerm: 45,
    instructionalDayNumber: 45, classId: "class-fixture", studentId: "student-fixture",
    subjectId: "mathematics-fixture", activityId: "activity-fixture",
    occurredAt: "2026-12-15T00:00:00.000Z", provenance: "synthetic-fixture",
    ...overrides
  };
}

test("inspects actual Core learningHistory record shape without changing stored JSON", () => {
  const core = {
    version: "1.3.1",
    lesson: { lessonId: "lesson-fixture", day: 46, subject: "Mathematics" },
    learningHistory: [
      { historyId: "history-fixture-1", timestamp: "2026-12-01T00:00:00.000Z", studentId: "student-fixture", classId: "class-fixture", day: 365, subject: "Mathematics", status: "completed", evidence: { source: "fixture" } },
      { historyId: "history-fixture-2", timestamp: "2026-12-02T00:00:00.000Z", studentId: "student-fixture", classId: "class-fixture", day: 116, lessonId: "lesson-fixture", subject: "English", status: "recorded", evidence: null },
      { historyId: "history-fixture-3", timestamp: "2026-12-03T00:00:00.000Z", studentId: "student-fixture", classId: "class-fixture", day: 45, subject: "Science", status: "completed", evidence: { source: "photo-reference-only" } }
    ]
  };
  const raw = JSON.stringify(core);
  const storage = fixtureStorage({ pacificEducationCoreState: raw });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.equal(result.stores.pacificEducationCoreState.status, "read");
  assert.deepEqual(result.stores.pacificEducationCoreState.counts, { legacy: 3, current: 0, review: 0 });
  assert.equal(storage.writes.length, 0);
  assert.equal(storage.getItem("pacificEducationCoreState"), raw);
  assert.deepEqual(JSON.parse(raw), core);
});

test("inspects actual offline queue metadata shape and keeps 1–365 entries legacy", () => {
  const queue = [
    { type: "lesson_completion", lessonId: "lesson-a", dayNumber: 115, completed: true, queuedAt: "2026-12-10T00:00:00.000Z" },
    { type: "progress", lessonId: "lesson-b", dayNumber: 365, completed: false, queuedAt: "2026-12-11T00:00:00.000Z" }
  ];
  const raw = JSON.stringify(queue);
  const storage = fixtureStorage({ pacificEducationOfflineProgressQueue: raw });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.equal(result.stores.pacificEducationOfflineProgressQueue.status, "read");
  assert.deepEqual(result.stores.pacificEducationOfflineProgressQueue.counts, { legacy: 2, current: 0, review: 0 });
  assert.equal(storage.writes.length, 0);
  assert.equal(storage.getItem("pacificEducationOfflineProgressQueue"), raw);
});

test("inspects learner response rows using their observed day and dayNumber fields", () => {
  const responses = [
    { responseId: "response-fixture", studentId: "student-fixture", classId: "class-fixture", subjectId: "math-fixture", term: "Term 1", day: 1, response: "synthetic", status: "pending-teacher-review" },
    { responseId: "response-fixture-2", studentId: "student-fixture", classId: "class-fixture", subjectId: "english-fixture", term: "Term 2", dayNumber: 46, activityId: "daily-46-English", status: "recorded" }
  ];
  const storage = fixtureStorage({ pacificEducationActivityResponses: JSON.stringify(responses) });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.deepEqual(result.stores.pacificEducationActivityResponses.counts, { legacy: 2, current: 0, review: 0 });
  assert.equal(storage.writes.length, 0);
});


test("inspects actual home audio submission rows without altering evidence", () => {
  const submissions = [
    { submissionId: "audio-fixture-1", classId: "class-fixture", studentId: "student-fixture", subject: "English", term: "Term 1", day: 115, type: "daily-activity-audio", status: "pending-special-education-review", submittedAt: "2026-12-15T00:00:00.000Z" }
  ];
  const raw = JSON.stringify(submissions);
  const storage = fixtureStorage({ pacificEducationHomeSubmissions: raw });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.deepEqual(result.stores.pacificEducationHomeSubmissions.counts, { legacy: 1, current: 0, review: 0 });
  assert.equal(storage.writes.length, 0);
  assert.equal(storage.getItem("pacificEducationHomeSubmissions"), raw);
});

test("classifies explicitly versioned 115-day events and rejects incomplete new markers", () => {
  const storage = fixtureStorage({
    pacificEducationActivityResponses: JSON.stringify([
      newEvent(),
      newEvent({ eventId: "", dayOfTerm: 46, instructionalDayNumber: 46 }),
      { eventId: "partial-new-event", calendarVersion: "pacedu-115-v1", dayNumber: 46 }
    ])
  });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.deepEqual(result.stores.pacificEducationActivityResponses.counts, { legacy: 0, current: 1, review: 2 });
  assert.equal(storage.writes.length, 0);
});


test("preserves keyed role evidence maps for manual review instead of treating them as event arrays", () => {
  const roleEvidence = {
    "student:activity-fixture:Term 1": {
      role: "student", completed: true, day: 46, subject: "Mathematics",
      activityId: "activity-fixture", response: "synthetic response",
      savedAt: "2026-12-15T00:00:00.000Z"
    }
  };
  const raw = JSON.stringify(roleEvidence);
  const storage = fixtureStorage({ pacificEducationRoleActivityEvidenceV1: raw });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.equal(result.stores.pacificEducationRoleActivityEvidenceV1.status, "manual-review");
  assert.equal(result.stores.pacificEducationRoleActivityEvidenceV1.reason, "EXPECTED_ARRAY_CONTAINER");
  assert.equal(storage.writes.length, 0);
  assert.equal(storage.getItem("pacificEducationRoleActivityEvidenceV1"), raw);
});

test("does not reinterpret role daily progress keyed map as an event array", () => {
  const map = { "12:Mathematics": { completed: true, day: 12, subject: "Mathematics", activityId: "activity-fixture" } };
  const storage = fixtureStorage({ pacificEducationStudentDailyActivityProgressV1: JSON.stringify(map) });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.equal(result.stores.pacificEducationStudentDailyActivityProgressV1.status, "manual-review");
  assert.equal(result.stores.pacificEducationStudentDailyActivityProgressV1.reason, "KEYED_PROGRESS_MAP_NOT_EVENT_ARRAY");
  assert.equal(storage.writes.length, 0);
});

test("malformed and wrong-shaped stores are surfaced without replacing their original values", () => {
  const malformed = "{broken-json";
  const objectQueue = JSON.stringify({ pending: true });
  const storage = fixtureStorage({
    pacificEducationCoreState: malformed,
    pacificEducationOfflineProgressQueue: objectQueue
  });
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.equal(result.stores.pacificEducationCoreState.status, "unreadable");
  assert.equal(result.stores.pacificEducationOfflineProgressQueue.status, "manual-review");
  assert.equal(storage.writes.length, 0);
  assert.equal(storage.getItem("pacificEducationCoreState"), malformed);
  assert.equal(storage.getItem("pacificEducationOfflineProgressQueue"), objectQueue);
});

test("read-only storage inspection rejects missing storage interface", () => {
  const result = compatibility.inspectStorageSnapshot(null);
  assert.equal(result.validStorage, false);
  assert.equal(result.readOnly, undefined);
});

test("inspection reads only the known keys and never writes, clears, or migrates", () => {
  const storage = fixtureStorage({});
  const result = compatibility.inspectStorageSnapshot(storage);
  assert.equal(result.readOnly, true);
  assert.deepEqual(storage.writes, []);
  assert.deepEqual(new Set(storage.reads), new Set([
    "pacificEducationCoreState",
    "pacificEducationActivityResponses",
    "pacificEducationHomeSubmissions",
    "pacificEducationOfflineProgressQueue",
    "pacificEducationRoleActivityEvidenceV1",
    "pacificEducationStudentDailyActivityProgressV1"
  ]));
  assert.equal(typeof compatibility.migrate, "undefined");
  assert.equal(typeof compatibility.clear, "undefined");
});
