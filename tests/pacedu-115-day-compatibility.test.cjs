const test = require("node:test");
const assert = require("node:assert/strict");
const compatibility = require("../src/js/pacedu115DayCompatibility.js");

function newEvent(overrides = {}) {
  return {
    schemaVersion: 1,
    calendarVersion: "pacedu-115-v1",
    eventId: "evt-2026-001",
    academicYearId: "AY-2027",
    termId: "Term 2",
    dayOfTerm: 1,
    instructionalDayNumber: 46,
    classId: "class-1",
    studentId: "student-1",
    subjectId: "math",
    activityId: "math-day-46",
    occurredAt: "2026-12-15T00:00:00.000Z",
    provenance: "teacher-recorded",
    ...overrides
  };
}

test("preserves legacy 365-day records without renumbering, including days 1–115", () => {
  for (const day of [1, 45, 46, 90, 91, 115, 116, 365]) {
    const original = {
      day,
      status: "completed",
      studentId: "student-legacy",
      classId: "class-legacy",
      evidence: { id: "evidence-" + day, timestamp: "2025-01-01T00:00:00Z" }
    };
    const before = JSON.stringify(original);
    const result = compatibility.classifyRecord(original);
    assert.equal(result.classification, "legacy-365-history");
    assert.equal(JSON.stringify(result.record), before);
    assert.equal(original.day, day);
  }
});

test("also recognizes the legacy offline queue dayNumber field without changing it", () => {
  const original = { type: "progress", lessonId: "legacy-lesson", dayNumber: 365, completed: true };
  const result = compatibility.classifyRecord(original);
  assert.equal(result.classification, "legacy-365-history");
  assert.deepEqual(result.record, original);
});

test("accepts only explicitly identified and internally consistent 115-day events", () => {
  const event = newEvent();
  assert.deepEqual(compatibility.validateNewEvent(event), { valid: true, reason: null });
  const result = compatibility.classifyRecord(event);
  assert.equal(result.classification, "new-115-day-event");
  assert.deepEqual(result.record, event);
});

test("rejects 115-day-looking legacy records without explicit calendar identity", () => {
  const record = { day: 46, term: "Term 2", dayOfTerm: 1, status: "completed" };
  assert.equal(compatibility.classifyRecord(record).classification, "legacy-365-history");
});

test("quarantines missing identity, invalid dates, and calendar mismatches", () => {
  const cases = [
    newEvent({ eventId: "" }),
    newEvent({ academicYearId: "" }),
    newEvent({ occurredAt: "not-a-date" }),
    newEvent({ termId: "Term 1", dayOfTerm: 46, instructionalDayNumber: 46 }),
    newEvent({ instructionalDayNumber: 365 }),
    newEvent({ calendarVersion: "unknown-version" })
  ];
  for (const record of cases) {
    assert.equal(compatibility.classifyRecord(record).classification, "manual-review");
  }
});

test("inspection reports legacy, current, and review counts without modifying source records", () => {
  const legacy = { day: 115, status: "completed", evidenceId: "keep-me" };
  const current = newEvent();
  const ambiguous = { completed: true, day: 0 };
  const source = [legacy, current, ambiguous];
  const before = JSON.stringify(source);
  const result = compatibility.inspectCollection(source);
  assert.equal(result.validCollection, true);
  assert.deepEqual(result.counts, { legacy: 1, current: 1, review: 1 });
  assert.equal(JSON.stringify(source), before);
});

test("rejects a non-array collection without attempting recovery or writes", () => {
  const result = compatibility.inspectCollection({ corrupted: true });
  assert.equal(result.validCollection, false);
  assert.deepEqual(result.counts, { legacy: 0, current: 0, review: 1 });
  assert.deepEqual(result.records, []);
});

test("exposes no storage or migration methods", () => {
  assert.equal(Object.hasOwn(compatibility, "write"), false);
  assert.equal(Object.hasOwn(compatibility, "migrate"), false);
  assert.equal(Object.hasOwn(compatibility, "clear"), false);
  assert.equal(Object.isFrozen(compatibility), true);
});

test("does not mistake unrelated schema-versioned legacy entries for new calendar events", () => {
  const legacy = { schemaVersion: 1, day: 46, status: "completed", note: "older record format" };
  const result = compatibility.classifyRecord(legacy);
  assert.equal(result.classification, "legacy-365-history");
  assert.deepEqual(result.record, legacy);
});
