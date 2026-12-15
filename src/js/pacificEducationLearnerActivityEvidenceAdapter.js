/* PacEdu learner-activity evidence adapter.
 * Explicit-call only: it does not patch the learner runtime, read localStorage,
 * migrate legacy records, or delete/replace source records.
 */
(function (window) {
  "use strict";

  var MAX_RECORD_BYTES = 131072;

  function failure(reason) {
    return { success: false, reason: reason, prototype: true };
  }

  function toEvidenceRecord(response, options) {
    options = options || {};
    if (!response || typeof response !== "object" || Array.isArray(response)) {
      return failure("INVALID_ACTIVITY_RESPONSE");
    }
    if (typeof options.eventId !== "string" || !options.eventId.trim() || options.eventId.length > 256) {
      return failure("EXPLICIT_EVENT_ID_REQUIRED");
    }
    if (typeof response.type !== "string" || !response.type.trim()) {
      return failure("ACTIVITY_TYPE_REQUIRED");
    }
    var record = {
      eventId: options.eventId,
      category: "learner-activity-response",
      schemaVersion: 1,
      capturedAt: typeof response.date === "string" ? response.date : null,
      learnerId: response.studentId || null,
      identityStatus: response.identityStatus || "awaiting-verified-learner-and-class",
      classId: response.classId || null,
      classLevel: response.classLevel || null,
      subjectId: response.subject || null,
      term: response.term || null,
      dayNumber: Number.isFinite(Number(response.day)) ? Number(response.day) : null,
      activityId: response.activityId || null,
      reviewStatus: response.reviewStatus || "pending-teacher-review",
      payload: response
    };
    var serialized;
    try { serialized = JSON.stringify(record); }
    catch (error) { return failure("RECORD_NOT_SERIALIZABLE"); }
    if (typeof serialized !== "string" || serialized.length > MAX_RECORD_BYTES) {
      return failure("RECORD_TOO_LARGE");
    }
    return { success: true, record: record, prototype: true };
  }

  function append(store, response, options) {
    if (!store || typeof store.append !== "function") {
      return Promise.resolve(failure("EVIDENCE_STORE_UNAVAILABLE"));
    }
    var adapted = toEvidenceRecord(response, options);
    if (!adapted.success) return Promise.resolve(adapted);
    return Promise.resolve().then(function () {
      return store.append(adapted.record);
    }).catch(function () {
      return failure("EVIDENCE_APPEND_FAILED");
    });
  }

  window.PacificEducationLearnerActivityEvidenceAdapter = Object.freeze({
    toEvidenceRecord: toEvidenceRecord,
    append: append,
    productionApproved: false,
    maxRecordBytes: MAX_RECORD_BYTES
  });
})(window);
