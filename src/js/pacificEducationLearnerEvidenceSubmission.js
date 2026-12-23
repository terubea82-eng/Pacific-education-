(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacificEducationLearnerEvidenceSubmissionModule = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function create(options) {
    const win = options && options.window ? options.window : options;
    if (!win) throw fail("WINDOW_REQUIRED", "Learner evidence submission requires a browser window.");
    const pendingKey = "paceduLearnerEvidencePendingV1";
    const activityKey = "pacificEducationActivityResponses";
    const homeKey = "pacificEducationHomeSubmissions";

    function fingerprint(input) {
      return JSON.stringify({
        type: input.type,
        response: input.response || "",
        audioDataUrl: input.audioDataUrl || "",
        context: input.context || {},
        outcome: input.outcome || {}
      });
    }

    function getPending(input) {
      const signature = fingerprint(input);
      let stored = null;
      try {
        stored = JSON.parse(win.sessionStorage.getItem(pendingKey) || "null");
      } catch (_) {
        throw fail("PENDING_STATE_UNREADABLE", "The pending submission identity could not be read safely.");
      }
      if (stored && stored.fingerprint === signature &&
          stored.recordId && stored.eventId && stored.createdAt &&
          (!input.audioDataUrl || stored.mediaId)) return stored;
      if (!win.crypto || typeof win.crypto.randomUUID !== "function") {
        throw fail("SECURE_ID_UNAVAILABLE", "Secure submission IDs are unavailable; the answer has not been saved.");
      }
      const next = {
        fingerprint: signature,
        recordId: "learner-record-" + win.crypto.randomUUID(),
        eventId: "learner-event-" + win.crypto.randomUUID(),
        mediaId: input.audioDataUrl ? "learner-media-" + win.crypto.randomUUID() : null,
        createdAt: new Date().toISOString()
      };
      try {
        win.sessionStorage.setItem(pendingKey, JSON.stringify(next));
      } catch (_) {
        throw fail("PENDING_STATE_UNAVAILABLE", "The retry identity could not be retained; the answer has not been saved.");
      }
      return next;
    }

    function appendLegacy(key, row, identityField) {
      let rows;
      try {
        const raw = win.localStorage.getItem(key);
        rows = raw == null || raw === "" ? [] : JSON.parse(raw);
        if (!Array.isArray(rows)) return false;
        // A canonical commit may survive a page interruption before the legacy
        // mirror finishes. Reuse its stable ID to make the mirror retry-safe.
        const identity = row && row[identityField];
        if (identity && rows.some(item => item && item[identityField] === identity)) return true;
        const limit = key === activityKey ? 500 : 100;
        if (rows.length >= limit) return false;
        rows.push(row);
        win.localStorage.setItem(key, JSON.stringify(rows));
        return true;
      } catch (_) {
        return false;
      }
    }

    function mirrorLegacy(input, pending, result) {
      const ctx = input.context || {};
      const outcome = input.outcome || {};
      const activityId = "daily-activity-" + input.type + "-day-" + ctx.dayNumber;
      const activityRow = {
        type: input.type,
        recordId: pending.recordId,
        eventId: pending.eventId,
        activityId,
        studentId: ctx.studentId || null,
        identityStatus: ctx.identityStatus || "awaiting-verified-learner-and-class",
        day: ctx.dayNumber,
        response: input.response || "",
        questionText: ctx.questionText,
        audioDataUrl: input.audioDataUrl || "",
        classId: ctx.classId,
        classLevel: ctx.level,
        subject: ctx.subjectId,
        term: ctx.term,
        curriculumContext: ctx,
        reviewStatus: outcome.status,
        date: pending.createdAt,
        evidenceStoreStatus: result.status
      };
      const activityMirrored = appendLegacy(activityKey, activityRow, "recordId");
      let homeMirrored = true;
      if (input.audioDataUrl) {
        let studentName = "Student";
        try {
          const learner = JSON.parse(win.sessionStorage.getItem("paceduActiveStudentContextV1") || "null");
          if (learner && learner.identityVerified === true) studentName = String(learner.displayName || "Student");
        } catch (_) {}
        homeMirrored = appendLegacy(homeKey, {
          submissionId: pending.mediaId,
          classId: ctx.classId,
          studentId: ctx.studentId || null,
          studentName,
          classLevel: ctx.level,
          subject: ctx.subjectId,
          term: ctx.term,
          type: "daily-activity-audio",
          activityType: input.type,
          day: ctx.dayNumber,
          answers: [{ questionNumber: 1, question: ctx.questionText, answer: input.response || "" }],
          audioDataUrl: input.audioDataUrl,
          status: "pending-special-education-review",
          submittedAt: pending.createdAt,
          evidenceRecordId: pending.recordId
        }, "submissionId");
      }
      return activityMirrored && homeMirrored;
    }

    async function save(input) {
      if (!input || typeof input !== "object" || !input.context || !input.outcome ||
          typeof input.type !== "string" || typeof input.response !== "string") {
        throw fail("INVALID_SUBMISSION", "The learner activity submission is incomplete.");
      }
      if (!input.response.trim() && !input.audioDataUrl) {
        throw fail("EMPTY_SUBMISSION", "Enter an answer or attach a voice recording before submitting.");
      }
      const runtime = win.PacificEducationEvidenceRuntime;
      if (!runtime || typeof runtime.start !== "function") {
        throw fail("EVIDENCE_RUNTIME_UNAVAILABLE", "The canonical evidence runtime is unavailable. Your answer has not been saved.");
      }
      const readiness = await runtime.start();
      if (!readiness || readiness.ready !== true) {
        throw fail("EVIDENCE_MIGRATION_BLOCKED", "Existing evidence needs recovery before new answers can be saved. Your answer has not been confirmed.");
      }
      const pending = getPending(input);
      const storeApi = win.PacificEducationEvidenceStore;
      const adapterApi = win.PacificEducationEvidenceAdapter;
      if (!storeApi || typeof storeApi.create !== "function" ||
          !adapterApi || typeof adapterApi.create !== "function") {
        throw fail("EVIDENCE_MODULE_UNAVAILABLE", "The canonical evidence modules are unavailable.");
      }
      const store = storeApi.create();
      try {
        const adapter = adapterApi.create({
          store,
          crypto: win.crypto,
          Blob: win.Blob,
          atob: win.atob
        });
        const ctx = input.context;
        const outcome = input.outcome;
        const activityId = "daily-activity-" + input.type + "-day-" + ctx.dayNumber;
        const committed = await adapter.submitActivity({
          recordId: pending.recordId,
          eventId: pending.eventId,
          mediaId: pending.mediaId,
          activityId,
          recordType: outcome.evidenceType,
          response: input.response,
          audioDataUrl: input.audioDataUrl || "",
          questionText: ctx.questionText,
          createdAt: pending.createdAt,
          studentId: ctx.studentId,
          identityStatus: ctx.identityStatus,
          classId: ctx.classId,
          classLevel: ctx.level,
          subject: ctx.subjectId,
          term: ctx.term,
          day: ctx.dayNumber,
          type: input.type,
          activityTitle: ctx.activityTitle,
          curriculumContext: ctx,
          reviewStatus: outcome.status,
          score: outcome.score,
          assessed: outcome.assessed,
          passingScore: 60,
          assessmentId: activityId
        });
        const legacyMirrored = mirrorLegacy(input, pending, committed);
        const recorder = win.PacificEducationDailyProgressRecorder;
        if (recorder && typeof recorder.record === "function") {
          try {
            recorder.record({
              status: outcome.assessed ? "assessed" : "practised",
              evidenceType: outcome.evidenceType,
              score: outcome.score,
              passingScore: 60,
              activityId,
              classId: ctx.classId,
              assessmentId: activityId,
              level: ctx.level,
              subjectId: ctx.subjectId,
              term: ctx.term,
              dayNumber: ctx.dayNumber,
              notes: "Pilot learner response. Review status: " + outcome.status
            });
          } catch (_) {}
        }
        // Keep the stable submission identity until every compatibility mirror is durable.
        // Canonical evidence may already be committed when localStorage is unavailable;
        // retaining this identity lets a retry safely finish the mirror without duplicating evidence.
        if (legacyMirrored) {
          try { win.sessionStorage.removeItem(pendingKey); } catch (_) {}
        }
        return Object.freeze({
          status: committed.status,
          ready: true,
          recordId: committed.recordId,
          revision: committed.revision,
          mediaCount: committed.mediaCount,
          legacyMirrored
        });
      } finally {
        if (store && typeof store.close === "function") store.close();
      }
    }

    return Object.freeze({ save });
  }

  return Object.freeze({ create });
});
