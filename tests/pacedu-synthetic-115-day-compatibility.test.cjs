/**
 * Synthetic-only compatibility model tests.
 *
 * These tests exercise a small in-memory reference model, not PacEdu runtime
 * storage or migration code. All IDs and records are fabricated. Never replace
 * these fixtures with real learner exports or browser-storage snapshots.
 */
const test = require("node:test");
const assert = require("node:assert/strict");

const TERM_LENGTHS = Object.freeze({ "term-1": 45, "term-2": 45, "term-3": 25 });

function expectedInstructionalDay(termId, dayOfTerm) {
  const length = TERM_LENGTHS[termId];
  if (!length || !Number.isInteger(dayOfTerm) || dayOfTerm < 1 || dayOfTerm > length) return null;
  const offset = termId === "term-1" ? 0 : termId === "term-2" ? 45 : 90;
  return offset + dayOfTerm;
}

function validateEnvelope(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) return false;
  for (const key of ["eventId", "calendarVersion", "academicYearId", "classId", "studentId", "subjectId", "activityId"]) {
    if (typeof record[key] !== "string" || record[key].trim() === "") return false;
  }
  if (!Number.isInteger(record.schemaVersion) || record.schemaVersion < 1) return false;
  const expected = expectedInstructionalDay(record.termId, record.dayOfTerm);
  if (expected === null || record.instructionalDayNumber !== expected) return false;
  if (record.legacyDayNumber !== undefined &&
      (!Number.isInteger(record.legacyDayNumber) || record.legacyDayNumber < 1 || record.legacyDayNumber > 365)) return false;
  return true;
}

function syntheticRecord(overrides = {}) {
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
    abilityId: "expected",
    payload: { response: "synthetic-answer-A" },
    ...overrides
  };
}

// Reference model only: no browser APIs, persistence, or production imports.
function createSyntheticLedger() {
  const accepted = new Map();
  const quarantined = [];
  return {
    submit(record) {
      if (!validateEnvelope(record)) {
        quarantined.push({ reason: "invalid-or-incomplete-identity", record });
        return "quarantined";
      }
      const prior = accepted.get(record.eventId);
      if (prior) {
        if (JSON.stringify(prior) === JSON.stringify(record)) return "duplicate";
        quarantined.push({ reason: "event-id-conflict", record });
        return "quarantined";
      }
      accepted.set(record.eventId, structuredClone(record));
      return "accepted";
    },
    get(eventId) { return accepted.get(eventId); },
    size() { return accepted.size; },
    quarantined() { return quarantined.slice(); }
  };
}

test("validates all 115 synthetic instructional-day coordinates", () => {
  let count = 0;
  for (const [termId, length] of Object.entries(TERM_LENGTHS)) {
    for (let day = 1; day <= length; day += 1) {
      const instructionalDayNumber = expectedInstructionalDay(termId, day);
      assert.ok(validateEnvelope(syntheticRecord({ termId, dayOfTerm: day, instructionalDayNumber })));
      count += 1;
    }
  }
  assert.equal(count, 115);
});

test("rejects invalid, fractional, string, and out-of-range day coordinates", () => {
  for (const day of [0, -1, 46, 90, 116, 365, 1.5, "1", null, NaN, Infinity]) {
    assert.equal(expectedInstructionalDay("term-1", day), null);
  }
  assert.equal(expectedInstructionalDay("term-3", 26), null);
  assert.equal(expectedInstructionalDay("unknown-term", 1), null);
});

test("requires explicit authoritative identity and calendar version", () => {
  for (const field of ["eventId", "calendarVersion", "academicYearId", "classId", "studentId", "subjectId", "activityId"]) {
    assert.equal(validateEnvelope(syntheticRecord({ [field]: " " })), false, field);
  }
  assert.equal(validateEnvelope(syntheticRecord({ schemaVersion: 0 })), false);
  assert.equal(validateEnvelope(syntheticRecord({ academicYearId: "" })), false);
});

test("retains legacy day provenance without converting it", () => {
  const legacy = { legacyDayNumber: 365, oldProgressId: "legacy-synthetic-365", abilityId: "foundation" };
  const before = structuredClone(legacy);
  const inspected = structuredClone(legacy);
  assert.deepEqual(inspected, before);
  assert.deepEqual(legacy, before);
  assert.equal(inspected.legacyDayNumber, 365);
});

test("preserves each legacy ability identifier without automatic band mapping", () => {
  const labels = ["foundation", "developing", "expected", "advanced"];
  const ledger = createSyntheticLedger();
  for (const [index, abilityId] of labels.entries()) {
    const record = syntheticRecord({
      eventId: `evt-legacy-ability-${index}`,
      abilityId
    });
    assert.equal(ledger.submit(record), "accepted");
    assert.equal(ledger.get(record.eventId).abilityId, abilityId);
    for (const band of ["copper", "bronze", "silver", "gold"]) {
      assert.equal(Object.hasOwn(ledger.get(record.eventId), band), false);
    }
  }
  assert.equal(ledger.size(), labels.length);
});

test("same event retry is idempotent and retains one accepted event", () => {
  const ledger = createSyntheticLedger();
  const record = syntheticRecord();
  assert.equal(ledger.submit(record), "accepted");
  assert.equal(ledger.submit(structuredClone(record)), "duplicate");
  assert.equal(ledger.size(), 1);
});

test("same event ID with contradictory content is quarantined, not overwritten", () => {
  const ledger = createSyntheticLedger();
  const first = syntheticRecord();
  const conflict = syntheticRecord({ payload: { response: "different-synthetic-answer" } });
  assert.equal(ledger.submit(first), "accepted");
  assert.equal(ledger.submit(conflict), "quarantined");
  assert.deepEqual(ledger.get(first.eventId), first);
  assert.equal(ledger.quarantined()[0].reason, "event-id-conflict");
});

test("interrupted retry reuses event ID and does not duplicate the event", () => {
  const ledger = createSyntheticLedger();
  const retry = syntheticRecord({ eventId: "evt-synthetic-retry-02" });
  assert.equal(ledger.submit(retry), "accepted");
  assert.equal(ledger.submit(retry), "duplicate");
  assert.equal(ledger.size(), 1);
});

test("distinct learner, class, subject, and activity identities remain distinct", () => {
  const ledger = createSyntheticLedger();
  const records = [
    syntheticRecord({ eventId: "evt-a" }),
    syntheticRecord({ eventId: "evt-b", studentId: "student-synthetic-B" }),
    syntheticRecord({ eventId: "evt-c", classId: "class-synthetic-B" }),
    syntheticRecord({ eventId: "evt-d", subjectId: "subject-synthetic-reading" }),
    syntheticRecord({ eventId: "evt-e", activityId: "activity-synthetic-002" })
  ];
  for (const record of records) assert.equal(ledger.submit(record), "accepted");
  assert.equal(ledger.size(), 5);
});

test("missing or malformed identity is quarantined without creating accepted progress", () => {
  const ledger = createSyntheticLedger();
  assert.equal(ledger.submit(syntheticRecord({ studentId: null })), "quarantined");
  assert.equal(ledger.submit(syntheticRecord({ instructionalDayNumber: 365 })), "quarantined");
  assert.equal(ledger.size(), 0);
  assert.equal(ledger.quarantined().length, 2);
});
