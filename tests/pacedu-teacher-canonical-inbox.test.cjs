const { test } = require("node:test");
const assert = require("node:assert/strict");
const Inbox = require("../src/js/pacificEducationTeacherCanonicalInbox.js");

function makeStore(records, events) {
  const calls = { evidence: [], reviews: [] };
  return {
    calls,
    async listEvidence(options) {
      calls.evidence.push(options);
      const start = options.afterRecordId ? Number(options.afterRecordId) : 0;
      const slice = records.slice(start, start + options.limit);
      const next = start + slice.length;
      return { records: slice, nextCursor: next < records.length ? String(next) : null, hasMore: next < records.length };
    },
    async listReviewEvents(options) {
      calls.reviews.push(options);
      const start = options.afterReviewEventId ? Number(options.afterReviewEventId) : 0;
      const slice = events.slice(start, start + options.limit);
      const next = start + slice.length;
      return { events: slice, nextCursor: next < events.length ? String(next) : null, hasMore: next < events.length };
    }
  };
}

test("canonical inbox projects new learner evidence and approved legacy sources only", async () => {
  const store = makeStore([
    { recordId: "new-1", eventId: "evt-1", revision: 1, recordType: "daily-practice", createdAt: "2026-12-23T10:00:00Z", studentId: "s1", classId: "c1", classLevel: "Class 1", subject: "Maths", term: "Term 1", day: 1, response: "4", questionText: "2+2?" },
    { recordId: "legacy-1", eventId: "evt-2", revision: 1, recordType: "legacy-import", legacySourceKey: "pacificEducationActivityResponses", createdAt: "2026-12-22T10:00:00Z", payload: { identityVerification: "unverified", legacyRecord: { studentName: "Learner A", response: "Answer", day: 2, subject: "English" } } },
    { recordId: "ignored-1", eventId: "evt-3", revision: 1, recordType: "legacy-import", legacySourceKey: "pacificEducationOfflineProgressQueue", payload: { legacyRecord: { response: "not learner work" } } },
    { recordId: "ignored-2", eventId: "evt-4", revision: 1, recordType: "system-event", response: "ignore" }
  ], []);
  const result = await Inbox.create({ store }).load();
  assert.equal(result.readOnly, true);
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].recordId, "new-1");
  assert.equal(result.items[1].recordId, "legacy-1");
  assert.equal(result.items[1].identityVerification, "unverified");
  assert.equal(result.items[1].reviewStatus, "pending-teacher-review");
});

test("canonical inbox derives the latest append-only teacher review without editing evidence", async () => {
  const store = makeStore([
    { recordId: "evidence-1", eventId: "evt-1", revision: 1, recordType: "daily-practice", createdAt: "2026-12-23", response: "work", studentId: "s1" }
  ], [
    { reviewEventId: "review-1", evidenceRecordId: "evidence-1", action: "commented", createdAt: "2026-12-23T09:00:00Z", comment: "Please check units." },
    { reviewEventId: "review-2", evidenceRecordId: "evidence-1", action: "returned", createdAt: "2026-12-23T10:00:00Z", comment: "Try again." }
  ]);
  const result = await Inbox.create({ store }).load();
  assert.equal(result.items[0].reviewStatus, "returned-for-more-work");
  assert.equal(result.items[0].latestReviewEvent.reviewEventId, "review-2");
  assert.equal(result.items[0].latestReviewEvent.comment, "Try again.");
  assert.equal(store.calls.evidence.length, 1);
  assert.equal(store.calls.reviews.length, 1);
});

test("canonical inbox follows bounded evidence and review-event cursors", async () => {
  const records = Array.from({ length: 5 }, (_, i) => ({
    recordId: "r" + i, eventId: "e" + i, recordType: "daily-practice",
    response: "answer", createdAt: "2026-12-2" + i
  }));
  const events = Array.from({ length: 5 }, (_, i) => ({
    reviewEventId: String(i + 1), evidenceRecordId: "r" + i, action: "approved", createdAt: "2026-12-2" + i
  }));
  const store = makeStore(records, events);
  const result = await Inbox.create({ store, pageSize: 2, maxRecords: 4 }).load();
  assert.equal(result.items.length, 4);
  assert.equal(store.calls.evidence.length, 2);
  assert.equal(store.calls.evidence[1].afterRecordId, "2");
  assert.equal(store.calls.reviews.length, 2);
  assert.equal(store.calls.reviews[1].afterReviewEventId, "2");
  assert.equal(result.evidenceTruncated, true);
  assert.equal(result.reviewsTruncated, true);
});

test("canonical inbox fails closed for invalid limits and missing readers", () => {
  assert.throws(() => Inbox.create({ store: {}, pageSize: 0 }), error => error.code === "CANONICAL_INBOX_STORE_UNAVAILABLE");
  const valid = { listEvidence() {}, listReviewEvents() {} };
  assert.throws(() => Inbox.create({ store: valid, pageSize: 101 }), error => error.code === "INVALID_INBOX_LIMIT");
});

test("canonical inbox includes teacher-entered answers with unverified identity and pending review", async () => {
  const store = makeStore([{ recordId: "teacher-record-1", eventId: "teacher-event-1", revision: 1, recordType: "teacher-manual-answer", source: "pacedu-teacher-manual-answer", sourceFeature: "pacedu-teacher-manual-answer", responseSource: "teacher-entered-on-behalf-of-learner", teacherEnteredAnswer: true, identityStatus: "unverified-manual-learner-reference", createdAt: "2026-12-25T10:00:00Z", classId: "Class 4", classLevel: "Class 4", subject: "Mathematics", term: "Term 2", day: 12, response: "Eight", questionText: "How many objects?", curriculumContext: { learnerNameOrReference: "Learner A" }, reviewStatus: "pending-teacher-review", assessed: false, score: null }], []);
  const result = await Inbox.create({ store }).load();
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].teacherEnteredAnswer, true);
  assert.equal(result.items[0].response, "Eight");
  assert.equal(result.items[0].studentName, "Learner A");
  assert.equal(result.items[0].identityVerification, "unverified-manual-learner-reference");
  assert.equal(result.items[0].reviewStatus, "pending-teacher-review");
});
