const { test } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto").webcrypto;
const Adapter = require("../src/js/pacificEducationEvidenceAdapter.js");

function activity(overrides) {
  return Object.assign({
    recordId: "record-001",
    eventId: "event-001",
    activityId: "daily-activity-short-answer-day-1",
    recordType: "daily-practice",
    response: "My answer",
    questionText: "What is 2 + 2?",
    createdAt: "2026-12-23T00:00:00.000Z",
    studentId: "student-001",
    classId: "class-1",
    classLevel: "Class 1",
    subject: "Mathematics",
    term: "Term 1",
    day: 1
  }, overrides || {});
}

test("adapter awaits canonical store commit before confirming an answer", async () => {
  let received;
  const store = {
    async appendEvidence(record, media) {
      received = { record, media };
      await Promise.resolve();
      return { status: "committed", recordId: record.recordId, revision: 1 };
    }
  };
  const adapter = Adapter.create({ store, crypto, Blob, atob });
  const result = await adapter.submitActivity(activity());
  assert.equal(result.status, "committed");
  assert.equal(result.ready, true);
  assert.equal(received.record.response, "My answer");
  assert.equal(received.record.eventId, "event-001");
  assert.equal(received.media.length, 0);
});

test("adapter stores audio as a Blob in the same evidence append", async () => {
  let received;
  const store = {
    async appendEvidence(record, media) {
      received = { record, media };
      return { status: "committed", recordId: record.recordId, revision: 1 };
    }
  };
  const adapter = Adapter.create({ store, crypto, Blob, atob });
  const result = await adapter.submitActivity(activity({
    audioDataUrl: "data:audio/webm;base64,AQID",
    mediaId: "media-001"
  }));
  assert.equal(result.mediaCount, 1);
  assert.equal(received.media[0].mediaId, "media-001");
  assert.equal(received.media[0].blob.size, 3);
  assert.equal(received.media[0].blob.type, "audio/webm");
  assert.equal(received.media[0].recordId, "record-001");
});

test("adapter rejects failed persistence and never returns a success state", async () => {
  const adapter = Adapter.create({
    store: { async appendEvidence() { throw Object.assign(new Error("disk full"), { code: "QUOTA_EXCEEDED" }); } },
    crypto, Blob, atob
  });
  await assert.rejects(adapter.submitActivity(activity()), /disk full/);
});

test("adapter refuses to claim persistence when the store does not confirm commit", async () => {
  const adapter = Adapter.create({
    store: { async appendEvidence() { return { status: "pending" }; } },
    crypto, Blob, atob
  });
  await assert.rejects(adapter.submitActivity(activity()), error => error.code === "EVIDENCE_COMMIT_UNCONFIRMED");
});

test("adapter requires caller-retained stable IDs for safe interrupted retries", async () => {
  const adapter = Adapter.create({
    store: { async appendEvidence() { throw new Error("must not be called"); } },
    crypto, Blob, atob
  });
  await assert.rejects(adapter.submitActivity(activity({ eventId: "" })), error => error.code === "STABLE_EVENT_ID_REQUIRED");
});

test("adapter refuses malformed audio without discarding the answer through a fallback path", async () => {
  let called = false;
  const adapter = Adapter.create({
    store: { async appendEvidence() { called = true; return { status: "committed" }; } },
    crypto, Blob, atob
  });
  await assert.rejects(adapter.submitActivity(activity({ audioDataUrl: "not-a-data-url" })), error => error.code === "AUDIO_PAYLOAD_INVALID");
  assert.equal(called, false);
});

test("adapter accepts audio-only evidence and preserves assessment context", async () => {
  let received;
  const store = {
    async appendEvidence(record, media) {
      received = { record, media };
      return { status: "committed", recordId: record.recordId, revision: 1 };
    }
  };
  const adapter = Adapter.create({ store, crypto, Blob, atob });
  const result = await adapter.submitActivity(activity({
    response: "",
    audioDataUrl: "data:audio/webm;base64,AQID",
    mediaId: "media-audio-only",
    type: "short_answer",
    activityTitle: "Daily reading",
    curriculumContext: { subjectId: "English", dayNumber: 4 },
    score: null,
    assessed: false,
    assessmentId: "daily-reading-4"
  }));
  assert.equal(result.status, "committed");
  assert.equal(received.record.response, "");
  assert.equal(received.record.type, "short_answer");
  assert.equal(received.record.activityTitle, "Daily reading");
  assert.deepEqual(received.record.curriculumContext, { subjectId: "English", dayNumber: 4 });
  assert.equal(received.record.assessed, false);
  assert.equal(received.media.length, 1);
});

test("teacher manual answer uses a distinct canonical type and explicitly unverified provenance", async () => {
  let received;
  const adapter = Adapter.create({ store: { async appendEvidence(record, media) { received = { record, media }; return { status: "committed", recordId: record.recordId, revision: 1 }; } }, crypto, Blob, atob });
  const result = await adapter.submitTeacherManualAnswer({ recordId: "teacher-record-001", eventId: "teacher-event-001", activityId: "teacher-manual-day-12", response: "Eight", questionText: "How many objects?", createdAt: "2026-12-25T00:00:00.000Z", learnerNameOrReference: "Learner A", classId: "Class 4", subject: "Mathematics", term: "Term 2", day: 12 });
  assert.equal(result.status, "committed");
  assert.equal(received.record.recordType, "teacher-manual-answer");
  assert.equal(received.record.source, "pacedu-teacher-manual-answer");
  assert.equal(received.record.responseSource, "teacher-entered-on-behalf-of-learner");
  assert.equal(received.record.teacherEnteredAnswer, true);
  assert.equal(received.record.identityStatus, "unverified-manual-learner-reference");
  assert.equal(received.record.assessed, false);
  assert.equal(received.record.score, null);
  assert.equal(received.record.reviewStatus, "pending-teacher-review");
  assert.equal(received.media.length, 0);
});
test("teacher manual answer rejects incomplete learner context", async () => {
  const adapter = Adapter.create({ store: { async appendEvidence() { throw new Error("must not write"); } }, crypto, Blob, atob });
  await assert.rejects(adapter.submitTeacherManualAnswer({ recordId: "", eventId: "" }), error => error.code === "INCOMPLETE_TEACHER_MANUAL_ANSWER");
});
