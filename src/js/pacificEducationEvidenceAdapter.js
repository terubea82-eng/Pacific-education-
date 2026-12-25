(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacificEducationEvidenceAdapter = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function makeId(prefix, cryptoApi) {
    if (!cryptoApi || typeof cryptoApi.randomUUID !== "function") {
      throw fail("SECURE_ID_UNAVAILABLE", "Secure UUID generation is required before evidence can be saved.");
    }
    return prefix + "-" + cryptoApi.randomUUID();
  }

  function dataUrlToBlob(value, BlobImpl, atobImpl) {
    if (!value) return null;
    if (typeof value !== "string" || value.length > 20 * 1024 * 1024) {
      throw fail("AUDIO_PAYLOAD_INVALID", "Audio evidence is invalid or exceeds the safe import limit.");
    }
    const match = /^data:([^;,]+)?(;base64)?,([\s\S]*)$/i.exec(value);
    if (!match) throw fail("AUDIO_PAYLOAD_INVALID", "Audio evidence must be a valid data URL.");
    const mimeType = match[1] || "application/octet-stream";
    let bytes;
    try {
      if (match[2]) {
        const binary = atobImpl(match[3]);
        bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      } else {
        const decoded = decodeURIComponent(match[3]);
        bytes = new TextEncoder().encode(decoded);
      }
    } catch (_) {
      throw fail("AUDIO_PAYLOAD_INVALID", "Audio evidence could not be decoded safely.");
    }
    return new BlobImpl([bytes], { type: mimeType });
  }

  function create(options) {
    const settings = options || {};
    const store = settings.store;
    const cryptoApi = settings.crypto || (typeof crypto !== "undefined" ? crypto : null);
    const BlobImpl = settings.Blob || (typeof Blob !== "undefined" ? Blob : null);
    const atobImpl = settings.atob || (typeof atob !== "undefined" ? atob : null);

    async function submitActivity(input) {
      if (!store || typeof store.appendEvidence !== "function") {
        throw fail("EVIDENCE_STORE_UNAVAILABLE", "The canonical evidence store is unavailable.");
      }
      if (!input || typeof input !== "object" || Array.isArray(input)) {
        throw fail("INVALID_ACTIVITY", "Activity evidence must be supplied as an object.");
      }
      if (!input.eventId || !input.recordId) {
        throw fail("STABLE_EVENT_ID_REQUIRED", "Caller must retain recordId and eventId so an interrupted save can be retried idempotently.");
      }
      if (!input.activityId || !input.questionText || !input.createdAt ||
          !input.recordType || typeof input.response !== "string" ||
          (!input.response.trim() && !input.audioDataUrl)) {
        throw fail("INCOMPLETE_ACTIVITY", "Activity, question, timestamp, evidence type and a text or audio response are required.");
      }
      const media = [];
      if (input.audioDataUrl) {
        if (!BlobImpl || !atobImpl) throw fail("AUDIO_CONVERSION_UNAVAILABLE", "Audio conversion is unavailable.");
        const blob = dataUrlToBlob(input.audioDataUrl, BlobImpl, atobImpl);
        media.push({
          mediaId: input.mediaId || makeId("media", cryptoApi),
          recordId: input.recordId,
          mediaType: "learner-audio",
          blob: blob,
          mimeType: blob.type,
          createdAt: input.createdAt
        });
      }
      const record = {
        recordId: input.recordId,
        eventId: input.eventId,
        recordType: input.recordType,
        activityId: input.activityId,
        studentId: input.studentId || null,
        identityStatus: input.identityStatus || "awaiting-verified-learner-and-class",
        classId: input.classId || null,
        classLevel: input.classLevel || "",
        subject: input.subject || "",
        term: input.term || "",
        day: Number(input.day) || 1,
        questionText: input.questionText,
        response: input.response,
        type: input.type || null,
        activityTitle: input.activityTitle || "",
        curriculumContext: input.curriculumContext || null,
        reviewStatus: input.reviewStatus || "pending-teacher-review",
        score: input.score == null ? null : input.score,
        assessed: input.assessed === true,
        passingScore: input.passingScore == null ? null : input.passingScore,
        assessmentId: input.assessmentId || null,
        createdAt: input.createdAt,
        source: input.recordType === "teacher-manual-answer" ? "pacedu-teacher-manual-answer" : "pacedu-learner-activity", sourceFeature: input.recordType === "teacher-manual-answer" ? "pacedu-teacher-manual-answer" : "pacedu-learner-activity", responseSource: input.recordType === "teacher-manual-answer" ? "teacher-entered-on-behalf-of-learner" : "learner-entered", teacherEnteredAnswer: input.recordType === "teacher-manual-answer"
      };
      // The store commits record metadata and all media in one transaction.
      // No success is returned until the transaction has completed.
      const result = await store.appendEvidence(record, media);
      if (!result || !["committed", "already_committed"].includes(result.status)) {
        throw fail("EVIDENCE_COMMIT_UNCONFIRMED", "The evidence store did not confirm a durable commit.");
      }
      return Object.freeze({
        status: result.status,
        ready: true,
        recordId: result.recordId || record.recordId,
        revision: result.revision,
        mediaCount: media.length
      });
    }

    async function submitTeacherManualAnswer(input) {
      if (!input || typeof input !== "object" || Array.isArray(input)) throw fail("INVALID_TEACHER_MANUAL_ANSWER", "Teacher-entered evidence must be supplied as an object.");
      const required = ["recordId", "eventId", "activityId", "questionText", "createdAt", "response", "learnerNameOrReference", "classId", "subject", "term"];
      if (required.some(key => typeof input[key] !== "string" || !input[key].trim()) || typeof input.day !== "number" || !Number.isInteger(input.day) || input.day < 1 || input.day > 365) throw fail("INCOMPLETE_TEACHER_MANUAL_ANSWER", "Stable IDs, learner reference, class, subject, term, day, question, answer and timestamp are required.");
      return submitActivity({ recordId: input.recordId, eventId: input.eventId, activityId: input.activityId, recordType: "teacher-manual-answer", response: input.response, questionText: input.questionText, createdAt: input.createdAt, studentId: null, identityStatus: "unverified-manual-learner-reference", classId: input.classId, classLevel: input.classLevel || input.classId, subject: input.subject, term: input.term, day: input.day, type: "teacher-manual-answer", activityTitle: "Teacher-entered learner response", curriculumContext: Object.assign({}, input.curriculumContext || {}, { learnerNameOrReference: input.learnerNameOrReference.trim(), assignmentStatus: "unverified-manual-reference", teacherIdentityStatus: "unverified-prototype-context", responseMode: "teacher-manual-entry" }), reviewStatus: "pending-teacher-review", score: null, assessed: false, passingScore: null, assessmentId: null });
    }
    return Object.freeze({ submitActivity, submitTeacherManualAnswer });
  }

  return Object.freeze({ create, dataUrlToBlob });
});
