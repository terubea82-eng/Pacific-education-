/**
 * Synthetic contract tests only — NOT an application validator.
 *
 * This file deliberately has no imports from PacEdu runtime modules and uses
 * no learner records, browser storage, network, Firebase, or real school IDs.
 * It records the proposed fail-closed identity requirements for review.
 * Do not wire this into production until identity authorities and migration
 * policy are owner-approved.
 */
const test = require("node:test");
const assert = require("node:assert/strict");

const TERM_LENGTHS = Object.freeze({ "term-1": 45, "term-2": 45, "term-3": 25 });

function validateSyntheticEnvelope(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (value.prototype === true || value.productionEligible === false) return false;

  const required = [
    "eventId", "calendarVersion", "academicYearId",
    "termId", "classId", "studentId", "subjectId", "activityId"
  ];
  for (const key of required) {
    if (typeof value[key] !== "string" || value[key].trim() === "") return false;
  }
  if (!Number.isInteger(value.schemaVersion) || value.schemaVersion < 1) return false;
  const termLength = TERM_LENGTHS[value.termId];
  if (!termLength) return false;
  if (!Number.isInteger(value.dayOfTerm) || value.dayOfTerm < 1 || value.dayOfTerm > termLength) return false;
  const expectedDay = value.termId === "term-1" ? value.dayOfTerm
    : value.termId === "term-2" ? 45 + value.dayOfTerm
    : 90 + value.dayOfTerm;
  if (!Number.isInteger(value.instructionalDayNumber) || value.instructionalDayNumber !== expectedDay) return false;
  if (value.legacyDayNumber !== undefined &&
      (!Number.isInteger(value.legacyDayNumber) || value.legacyDayNumber < 1 || value.legacyDayNumber > 365)) return false;
  return true;
}

function envelope(overrides = {}) {
  return {
    eventId: "evt-synthetic-001",
    schemaVersion: 1,
    calendarVersion: "calendar-synthetic-v1",
    academicYearId: "year-synthetic-2027",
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

test("accepts a complete synthetic envelope with internally consistent day identity", () => {
  assert.equal(validateSyntheticEnvelope(envelope()), true);
});

test("accepts the last day of each synthetic term and correct 1–115 positions", () => {
  assert.equal(validateSyntheticEnvelope(envelope({ dayOfTerm: 45, instructionalDayNumber: 45 })), true);
  assert.equal(validateSyntheticEnvelope(envelope({ termId: "term-2", dayOfTerm: 45, instructionalDayNumber: 90 })), true);
  assert.equal(validateSyntheticEnvelope(envelope({ termId: "term-3", dayOfTerm: 25, instructionalDayNumber: 115 })), true);
});

test("rejects missing or blank authoritative identity fields", () => {
  for (const field of ["eventId", "calendarVersion", "academicYearId", "classId", "studentId", "subjectId", "activityId"]) {
    assert.equal(validateSyntheticEnvelope(envelope({ [field]: " " })), false, field);
  }
});

test("requires schemaVersion to be a positive integer, not a non-empty string", () => {
  assert.equal(validateSyntheticEnvelope(envelope({ schemaVersion: 1 })), true);
  for (const value of [undefined, null, "", "1", 0, -1, 1.5]) {
    assert.equal(validateSyntheticEnvelope(envelope({ schemaVersion: value })), false, String(value));
  }
});

test("rejects prototype/local-only context", () => {
  assert.equal(validateSyntheticEnvelope(envelope({ prototype: true })), false);
  assert.equal(validateSyntheticEnvelope(envelope({ productionEligible: false })), false);
});

test("rejects invented, unknown, or inconsistent calendar positions", () => {
  assert.equal(validateSyntheticEnvelope(envelope({ termId: "Term 1" })), false);
  assert.equal(validateSyntheticEnvelope(envelope({ dayOfTerm: 46, instructionalDayNumber: 46 })), false);
  assert.equal(validateSyntheticEnvelope(envelope({ termId: "term-3", dayOfTerm: 26, instructionalDayNumber: 116 })), false);
  assert.equal(validateSyntheticEnvelope(envelope({ termId: "term-2", dayOfTerm: 1, instructionalDayNumber: 1 })), false);
});

test("does not infer academic year or calendar version from device time", () => {
  assert.equal(validateSyntheticEnvelope(envelope({ academicYearId: "" })), false);
  assert.equal(validateSyntheticEnvelope(envelope({ calendarVersion: "" })), false);
});

test("keeps legacy day provenance optional and read-only-shaped", () => {
  assert.equal(validateSyntheticEnvelope(envelope({ legacyDayNumber: 365 })), true);
  assert.equal(validateSyntheticEnvelope(envelope({ legacyDayNumber: 0 })), false);
  assert.equal(validateSyntheticEnvelope(envelope({ legacyDayNumber: 366 })), false);
});

test("different synthetic learner/class/subject contexts remain distinct", () => {
  const a = envelope();
  const b = envelope({ studentId: "student-synthetic-B" });
  const c = envelope({ classId: "class-synthetic-B" });
  const d = envelope({ subjectId: "subject-synthetic-reading" });
  assert.equal(new Set([a, b, c, d].map(x =>
    [x.academicYearId, x.calendarVersion, x.termId, x.dayOfTerm, x.classId, x.studentId, x.subjectId, x.activityId].join("|")
  )).size, 4);
});

test("rejects non-object envelopes", () => {
  assert.equal(validateSyntheticEnvelope(null), false);
  assert.equal(validateSyntheticEnvelope("not-an-envelope"), false);
  assert.equal(validateSyntheticEnvelope([]), false);
});
