const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadAdapter() {
  const window = {};
  const context = { window, console };
  context.globalThis = context;
  vm.runInNewContext(
    fs.readFileSync("src/js/pacificEducationLearnerActivityEvidenceAdapter.js", "utf8"),
    context,
    { filename: "pacificEducationLearnerActivityEvidenceAdapter.js" }
  );
  return window.PacificEducationLearnerActivityEvidenceAdapter;
}

test("activity adapter requires caller-supplied event identity and preserves source payload", () => {
  const adapter = loadAdapter();
  const response = {
    type: "short_answer",
    activityId: "daily-activity-short_answer-day-2",
    studentId: "synthetic-learner",
    classId: "synthetic-class",
    day: 2,
    response: "answer",
    audioDataUrl: "data:audio/test;base64,AA==",
    date: "2026-12-16T00:00:00.000Z"
  };
  assert.equal(adapter.toEvidenceRecord(response, {}).reason, "EXPLICIT_EVENT_ID_REQUIRED");
  const adapted = adapter.toEvidenceRecord(response, { eventId: "synthetic-event-1" });
  assert.equal(adapted.success, true);
  assert.equal(adapted.record.category, "learner-activity-response");
  assert.equal(adapted.record.identityStatus, "unverified-source-identity");
  assert.equal(adapted.record.reviewStatus, "pending-teacher-review");
  assert.deepEqual(JSON.parse(JSON.stringify(adapted.record.payload)), response);
  assert.equal(response.audioDataUrl, "data:audio/test;base64,AA==");
});

test("activity adapter refuses malformed responses and oversized media without writing", async () => {
  const adapter = loadAdapter();
  let writes = 0;
  const store = { append() { writes += 1; return Promise.resolve({ success: true }); } };
  const malformed = await adapter.append(store, null, { eventId: "synthetic-1" });
  const oversized = await adapter.append(store, {
    type: "short_answer",
    audioDataUrl: "x".repeat(140000)
  }, { eventId: "synthetic-2" });
  assert.equal(malformed.success, false);
  assert.equal(oversized.reason, "RECORD_TOO_LARGE");
  assert.equal(writes, 0);
});

test("activity adapter performs only explicit append calls and leaves caller source untouched", async () => {
  const adapter = loadAdapter();
  const response = { type: "multiple_choice", day: 1, response: "A" };
  let saved = null;
  const store = { append(record) { saved = record; return Promise.resolve({ success: true, eventId: record.eventId }); } };
  const result = await adapter.append(store, response, { eventId: "synthetic-event-2" });
  assert.equal(result.success, true);
  assert.equal(saved.eventId, "synthetic-event-2");
  assert.deepEqual(JSON.parse(JSON.stringify(response)), { type: "multiple_choice", day: 1, response: "A" });
});

test("activity adapter rejects absent store and non-serializable payloads safely", async () => {
  const adapter = loadAdapter();
  assert.equal((await adapter.append(null, { type: "short_answer" }, { eventId: "synthetic-3" })).reason, "EVIDENCE_STORE_UNAVAILABLE");
  const circular = { type: "short_answer" };
  circular.self = circular;
  assert.equal(adapter.toEvidenceRecord(circular, { eventId: "synthetic-4" }).reason, "RECORD_NOT_SERIALIZABLE");
});
