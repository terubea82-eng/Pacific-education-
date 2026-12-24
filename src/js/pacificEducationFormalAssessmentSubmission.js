(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacificEducationFormalAssessmentSubmissionModule = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function fingerprint(value) {
    return JSON.stringify(value);
  }

  function create(options) {
    const win = options && options.window ? options.window : options;
    if (!win) throw fail("WINDOW_REQUIRED", "Formal assessment submission requires a browser window.");

    function pendingKey(assessmentId) {
      return "paceduFormalAssessmentPendingV1:" + assessmentId;
    }

    function getPending(input) {
      const key = pendingKey(input.result.assessmentId);
      const signature = fingerprint({ result: input.result, context: input.context || {} });
      let stored;
      try { stored = JSON.parse(win.sessionStorage.getItem(key) || "null"); }
      catch (_) { throw fail("ASSESSMENT_PENDING_UNREADABLE", "The assessment retry identity is unreadable; no result was confirmed."); }
      if (stored) {
        if (stored.fingerprint !== signature || !stored.recordId || !stored.eventId) {
          throw fail("ASSESSMENT_ID_COLLISION", "This assessment ID is already linked to different result data.");
        }
        return stored;
      }
      if (!win.crypto || typeof win.crypto.randomUUID !== "function") {
        throw fail("SECURE_ID_UNAVAILABLE", "Secure assessment evidence IDs are unavailable; no result was saved.");
      }
      const next = {
        fingerprint: signature,
        assessmentId: input.result.assessmentId,
        recordId: "formal-assessment-record-" + win.crypto.randomUUID(),
        eventId: "formal-assessment-event-" + win.crypto.randomUUID(),
        createdAt: input.result.completedAt || new Date().toISOString(),
        result: input.result,
        context: input.context || {}
      };
      try { win.sessionStorage.setItem(key, JSON.stringify(next)); }
      catch (_) { throw fail("ASSESSMENT_PENDING_UNAVAILABLE", "The assessment retry identity could not be retained; no result was saved."); }
      return next;
    }

    async function submitResult(input) {
      if (!input || !input.result || typeof input.result !== "object" ||
          typeof input.result.assessmentId !== "string" || !input.result.assessmentId.trim() ||
          typeof input.result.classId !== "string" || !input.result.classId.trim() ||
          typeof input.result.type !== "string" || !Number.isFinite(input.result.percentage)) {
        throw fail("INVALID_ASSESSMENT_RESULT", "A formal assessment result with stable ID, class, type and percentage is required.");
      }
      const runtime = win.PacificEducationEvidenceRuntime;
      if (!runtime || typeof runtime.start !== "function") {
        throw fail("EVIDENCE_RUNTIME_UNAVAILABLE", "Canonical evidence is unavailable; the assessment result has not been saved.");
      }
      const readiness = await runtime.start();
      if (!readiness || readiness.ready !== true) {
        throw fail("EVIDENCE_MIGRATION_BLOCKED", "Existing evidence recovery is incomplete; the assessment result has not been confirmed.");
      }
      const pending = getPending(input);
      const storeApi = win.PacificEducationEvidenceStore;
      const adapterApi = win.PacificEducationEvidenceAdapter;
      if (!storeApi || typeof storeApi.create !== "function" ||
          !adapterApi || typeof adapterApi.create !== "function") {
        throw fail("EVIDENCE_MODULE_UNAVAILABLE", "Canonical assessment evidence modules are unavailable.");
      }
      const store = storeApi.create();
      try {
        const adapter = adapterApi.create({
          store,
          crypto: win.crypto,
          Blob: win.Blob,
          atob: win.atob
        });
        const result = pending.result;
        const context = pending.context || {};
        const response = JSON.stringify(result);
        const committed = await adapter.submitActivity({
          recordId: pending.recordId,
          eventId: pending.eventId,
          activityId: "formal-assessment-" + result.type + "-day-" + result.day,
          recordType: "formal-assessment-result",
          response,
          questionText: "Formal " + result.type + " assessment result",
          createdAt: pending.createdAt,
          studentId: context.studentId || null,
          identityStatus: context.identityStatus || "awaiting-verified-learner-and-class",
          classId: result.classId,
          classLevel: context.classLevel || "",
          subject: context.subject || "",
          term: context.term || "",
          day: result.day,
          type: "formal-assessment-result",
          activityTitle: "Formal " + result.type + " assessment",
          curriculumContext: context.curriculumContext || null,
          reviewStatus: "pending-teacher-review",
          score: result.percentage,
          assessed: true,
          passingScore: 80,
          assessmentId: result.assessmentId
        });
        if (!committed || !["committed", "already_committed"].includes(committed.status)) {
          throw fail("ASSESSMENT_COMMIT_UNCONFIRMED", "The canonical store did not confirm the assessment result.");
        }
        return Object.freeze({
          status: committed.status,
          ready: true,
          assessmentId: result.assessmentId,
          recordId: committed.recordId || pending.recordId,
          revision: committed.revision
        });
      } finally {
        if (store && typeof store.close === "function") store.close();
      }
    }

    function acknowledge(assessmentId) {
      if (typeof assessmentId !== "string" || !assessmentId.trim()) return false;
      try {
        win.sessionStorage.removeItem(pendingKey(assessmentId));
        return win.sessionStorage.getItem(pendingKey(assessmentId)) == null;
      } catch (_) { return false; }
    }

    function getPendingResult(assessmentId) {
      if (typeof assessmentId !== "string" || !assessmentId.trim()) return null;
      try {
        const value = JSON.parse(win.sessionStorage.getItem(pendingKey(assessmentId)) || "null");
        return value && value.result ? Object.freeze({
          result: value.result,
          context: value.context || {},
          recordId: value.recordId,
          eventId: value.eventId
        }) : null;
      } catch (_) {
        throw fail("ASSESSMENT_PENDING_UNREADABLE", "The saved assessment recovery record cannot be read safely.");
      }
    }

    return Object.freeze({ submitResult, acknowledge, getPendingResult });
  }

  return Object.freeze({ create });
});
