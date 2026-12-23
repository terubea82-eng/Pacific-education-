const { test } = require("node:test");
const assert = require("node:assert/strict");
const Submission = require("../src/js/pacificEducationTeacherReviewSubmission.js");

function review(overrides) {
  return Object.assign({
    reviewEventId: "review-001", eventId: "review-event-001",
    evidenceRecordId: "evidence-001", expectedEvidenceRevision: 1,
    action: "approved", reviewerId: "teacher-001", reviewerRole: "teacher",
    classId: "class-1", comment: "Checked against the rubric.", score: 100,
    createdAt: "2026-12-23T00:00:00.000Z"
  }, overrides || {});
}

test("teacher review submission waits for canonical append acknowledgement", async () => {
  let saved;
  const submission = Submission.create({ store: { async appendReviewEvent(input) {
    saved = input;
    await Promise.resolve();
    return { status: "committed", reviewEventId: input.reviewEventId };
  } } });
  const result = await submission.submitReview(review());
  assert.equal(result.status, "committed");
  assert.equal(result.ready, true);
  assert.equal(saved.reviewEventId, "review-001");
  assert.equal(saved.action, "approved");
});

test("teacher review submission is idempotent after an acknowledged retry", async () => {
  const submission = Submission.create({ store: { async appendReviewEvent() {
    return { status: "already_committed", reviewEventId: "review-001" };
  } } });
  const result = await submission.submitReview(review());
  assert.equal(result.status, "already_committed");
});

test("teacher review submission rejects non-teacher context before storage", async () => {
  let called = false;
  const submission = Submission.create({ store: { async appendReviewEvent() { called = true; return { status: "committed" }; } } });
  await assert.rejects(submission.submitReview(review({ reviewerRole: "student" })), error => error.code === "REVIEWER_NOT_TEACHER");
  assert.equal(called, false);
});

test("teacher review submission requires the evidence revision to prevent stale decisions", async () => {
  const submission = Submission.create({ store: { async appendReviewEvent() { throw new Error("must not be called"); } } });
  await assert.rejects(submission.submitReview(review({ expectedEvidenceRevision: 0 })), error => error.code === "INVALID_REVIEW_REVISION");
});

test("teacher review submission never reports success without durable acknowledgement", async () => {
  const submission = Submission.create({ store: { async appendReviewEvent() { return { status: "pending" }; } } });
  await assert.rejects(submission.submitReview(review()), error => error.code === "REVIEW_COMMIT_UNCONFIRMED");
});

test("teacher review submission rejects negative or non-finite marks", async () => {
  const submission = Submission.create({ store: { async appendReviewEvent() { throw new Error("must not be called"); } } });
  await assert.rejects(submission.submitReview(review({ score: -1 })), error => error.code === "INVALID_REVIEW_SCORE");
  await assert.rejects(submission.submitReview(review({ score: Infinity })), error => error.code === "INVALID_REVIEW_SCORE");
});
