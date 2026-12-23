(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacificEducationTeacherReviewSubmission = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function fail(code, message) { const error = new Error(message); error.code = code; return error; }
  function create(options) {
    const store = options && options.store;
    async function submitReview(input) {
      if (!store || typeof store.appendReviewEvent !== "function") throw fail("REVIEW_STORE_UNAVAILABLE", "The canonical teacher review event store is unavailable.");
      if (!input || typeof input !== "object" || Array.isArray(input)) throw fail("INVALID_REVIEW_EVENT", "A teacher review event is required.");
      const required = ["reviewEventId", "eventId", "evidenceRecordId", "reviewerId", "classId", "createdAt"];
      if (required.some(key => typeof input[key] !== "string" || !input[key].trim())) throw fail("INVALID_REVIEW_EVENT", "Stable event IDs, evidence, reviewer, class and timestamp are required.");
      if (!Number.isInteger(input.expectedEvidenceRevision) || input.expectedEvidenceRevision < 1) throw fail("INVALID_REVIEW_REVISION", "Reload the evidence and supply its current revision before reviewing.");
      if (input.reviewerRole !== "teacher") throw fail("REVIEWER_NOT_TEACHER", "Only the teacher review workflow may submit a review event.");
      if (!["approved", "returned", "commented", "marked"].includes(input.action)) throw fail("INVALID_REVIEW_ACTION", "Choose a supported teacher review action.");
      if (input.comment != null && typeof input.comment !== "string") throw fail("INVALID_REVIEW_COMMENT", "Teacher comments must be text.");
      if (input.score != null && (typeof input.score !== "number" || !Number.isFinite(input.score) || input.score < 0)) throw fail("INVALID_REVIEW_SCORE", "Score must be a non-negative number.");
      const result = await store.appendReviewEvent(input);
      if (!result || !["committed", "already_committed"].includes(result.status)) throw fail("REVIEW_COMMIT_UNCONFIRMED", "The canonical store did not confirm the review event.");
      return Object.freeze({ status: result.status, reviewEventId: result.reviewEventId || input.reviewEventId, evidenceRecordId: input.evidenceRecordId, ready: true });
    }
    return Object.freeze({ submitReview });
  }
  return Object.freeze({ create });
});
