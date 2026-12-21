/**
 * Synthetic-only acceptance tests for the PacEdu storage-recovery contract.
 *
 * These tests exercise an isolated in-memory model, NOT production storage
 * adapters or learner data. They are contract tests for the future repair.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fixtures = require("./fixtures/pacedu-storage-recovery-synthetic-fixtures.cjs");

function makeMemoryStore(initial = {}) {
  const values = new Map(Object.entries(initial));
  const quarantine = new Map();
  const journals = new Map();
  const versions = new Map();

  return {
    get(key) { return values.has(key) ? values.get(key) : null; },
    set(key, raw) { values.set(key, String(raw)); },
    quarantineRaw(key, raw, reason) {
      const id = "SYN-QUARANTINE-" + (quarantine.size + 1);
      quarantine.set(id, { sourceKey: key, raw, reason });
      return id;
    },
    quarantine,
    journals,
    versions,
    values
  };
}

test("fixtures are explicitly synthetic and exclude real storage targets", () => {
  assert.equal(fixtures.SYNTHETIC_ONLY, true);
  assert.ok(fixtures.forbiddenTargets.includes("real learner browser localStorage"));
  assert.ok(fixtures.forbiddenTargets.includes("Firebase or Firestore"));
});

test("preservation fixture retains raw evidence and all relationship identifiers", () => {
  const store = makeMemoryStore({
    activityResponses: fixtures.preservation.activityResponsesRaw,
    homeSubmissions: fixtures.preservation.homeSubmissionsRaw,
    offlineQueue: fixtures.preservation.offlineQueueRaw
  });

  const before = {
    activityResponses: store.get("activityResponses"),
    homeSubmissions: store.get("homeSubmissions"),
    offlineQueue: store.get("offlineQueue")
  };

  // A read-only inventory must not mutate any source bytes.
  assert.deepEqual({
    activityResponses: store.get("activityResponses"),
    homeSubmissions: store.get("homeSubmissions"),
    offlineQueue: store.get("offlineQueue")
  }, before);

  const response = JSON.parse(before.activityResponses)[0];
  const expected = fixtures.preservation.mediaRelationshipExpectations[response.responseId];
  assert.deepEqual(response.photoEvidenceIds, expected.photoEvidenceIds);
  assert.deepEqual(response.audioEvidenceIds, expected.audioEvidenceIds);
  assert.equal(response.review.reviewId, expected.reviewId);
  assert.equal(response.studentId, "SYN-STUDENT-0001");
  assert.equal(response.classId, "SYN-CLASS-0001");
});

test("malformed raw bytes are quarantined without replacing the source value", () => {
  const key = "SYNTHETIC:pacedu:malformed";
  for (const raw of [
    fixtures.malformed.truncatedJsonRaw,
    fixtures.malformed.validJsonWrongShapeRaw,
    fixtures.malformed.invalidRecordRaw
  ]) {
    const store = makeMemoryStore({ [key]: raw });
    const original = store.get(key);
    let parsed = null;
    let parseError = null;
    try { parsed = JSON.parse(original); } catch (error) { parseError = error; }

    const invalidShape = !Array.isArray(parsed);
    const invalidRecords = Array.isArray(parsed) && parsed.some(row =>
      !row || typeof row !== "object" || !row.responseId || !row.studentId
    );
    if (parseError || invalidShape || invalidRecords) {
      const reason = parseError ? "INVALID_JSON" : invalidShape ? "INVALID_SHAPE" : "INVALID_RECORD";
      store.quarantineRaw(key, original, reason);
    }

    assert.equal(store.get(key), original, "source raw value must remain byte-for-byte unchanged");
    assert.equal(store.quarantine.size, 1);
    assert.equal(store.quarantine.values().next().value.raw, original);
  }
});

test("concurrent stale writer receives conflict and retry preserves both writes", () => {
  const f = fixtures.concurrentWrites;
  const store = makeMemoryStore({ [f.storageKey]: f.initialRaw });
  store.versions.set(f.storageKey, f.initialVersion);

  function append(operation) {
    const currentVersion = store.versions.get(f.storageKey);
    if (operation.expectedVersion !== currentVersion) {
      return { status: "conflict", currentVersion };
    }
    const rows = JSON.parse(store.get(f.storageKey));
    rows.push(operation.append);
    store.set(f.storageKey, JSON.stringify(rows));
    store.versions.set(f.storageKey, currentVersion + 1);
    return { status: "committed", version: currentVersion + 1 };
  }

  assert.equal(append(f.writerA).status, "committed");
  const stale = append(f.writerB);
  assert.equal(stale.status, "conflict");
  assert.equal(stale.currentVersion, 13);

  const retry = { ...f.writerB, expectedVersion: stale.currentVersion };
  assert.equal(append(retry).status, "committed");

  const ids = JSON.parse(store.get(f.storageKey)).map(row => row.responseId);
  assert.deepEqual(ids.sort(), [
    "SYN-RESP-A-0001",
    "SYN-RESP-B-0001",
    "SYN-RESP-BASE-0001"
  ].sort());
});

test("interrupted staged transaction rolls back safely and recovery is idempotent", () => {
  const f = fixtures.interruptedRecovery;
  const store = makeMemoryStore({ [f.storageKey]: f.originalRaw });
  store.journals.set(f.transactionId, { ...f.journal });

  function recover() {
    const journal = store.journals.get(f.transactionId);
    if (!journal || journal.commitMarkerPresent !== true) {
      store.set(f.storageKey, f.originalRaw);
      store.journals.set(f.transactionId, { ...journal, phase: "rolled-back" });
      return "rolled-back";
    }
    store.set(f.storageKey, f.stagedRaw);
    store.journals.set(f.transactionId, { ...journal, phase: "committed" });
    return "committed";
  }

  assert.equal(recover(), "rolled-back");
  const once = store.get(f.storageKey);
  assert.equal(once, f.originalRaw);
  assert.equal(recover(), "rolled-back");
  assert.equal(store.get(f.storageKey), once);
  assert.equal(store.journals.get(f.transactionId).phase, "rolled-back");
});
