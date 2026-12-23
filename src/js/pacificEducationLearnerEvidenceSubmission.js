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
        const existingIndex = identity
          ? rows.findIndex(item => item && item[identityField] === identity)
          : -1;
        if (existingIndex >= 0) {
          // Matching IDs do not prove that an existing compatibility row is intact.
          // Rebuild it from canonical evidence and remove duplicate rows for this ID.
          rows[existingIndex] = row;
          for (let index = rows.length - 1; index >= 0; index -= 1) {
            if (index !== existingIndex && rows[index] && rows[index][identityField] === identity) {
              rows.splice(index, 1);
            }
          }
        } else {
          const limit = key === activityKey ? 500 : 100;
          if (rows.length >= limit) return false;
          rows.push(row);
        }
        const serialized = JSON.stringify(rows);
        win.localStorage.setItem(key, serialized);
        return win.localStorage.getItem(key) === serialized;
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
        if (legacyMirrored && recorder && typeof recorder.record === "function") {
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


    function roleFingerprint(input) {
      const record = Object.assign({}, input.record || {});
      delete record.savedAt;
      delete record.preparedDate;
      return JSON.stringify({
        storageKey: input.storageKey,
        record,
        reviewRow: input.reviewRow || {},
        progress: input.progress || {}
      });
    }

    function rolePending(input) {
      const key = "paceduRoleActivityEvidencePendingV1";
      const signature = roleFingerprint(input);
      let stored;
      try { stored = JSON.parse(win.sessionStorage.getItem(key) || "null"); }
      catch (_) { throw fail("ROLE_PENDING_UNREADABLE", "The role-activity retry identity cannot be read safely."); }
      if (stored && stored.fingerprint === signature && stored.recordId && stored.eventId) return stored;
      if (!win.crypto || typeof win.crypto.randomUUID !== "function") {
        throw fail("SECURE_ID_UNAVAILABLE", "Secure role-activity submission IDs are unavailable.");
      }
      const next = {
        fingerprint: signature,
        recordId: "role-evidence-" + win.crypto.randomUUID(),
        eventId: "role-event-" + win.crypto.randomUUID(),
        createdAt: new Date().toISOString()
      };
      try { win.sessionStorage.setItem(key, JSON.stringify(next)); }
      catch (_) { throw fail("ROLE_PENDING_UNAVAILABLE", "The role-activity retry identity could not be retained."); }
      return next;
    }

    function writeVerified(key, value) {
      try {
        const serialized = JSON.stringify(value);
        win.localStorage.setItem(key, serialized);
        return win.localStorage.getItem(key) === serialized;
      } catch (_) { return false; }
    }

    function mirrorRoleActivity(input, pending, committed) {
      const record = Object.assign({}, input.record, {
        recordId: pending.recordId,
        eventId: pending.eventId,
        evidenceStoreStatus: committed.status,
        storage: "canonical-evidence-with-local-compatibility-mirror"
      });
      let roleMirrored = false;
      try {
        const raw = win.localStorage.getItem(input.roleStorageKey || "pacificEducationRoleActivityEvidenceV1");
        const map = raw == null || raw === "" ? {} : JSON.parse(raw);
        if (!map || typeof map !== "object" || Array.isArray(map)) throw new Error("Role evidence map is malformed.");
        const baseKey = String(input.storageKey);
        const existing = map[baseKey];
        let targetKey = baseKey;
        if (existing && existing.recordId !== pending.recordId) targetKey = baseKey + "|" + pending.recordId;
        if (!map[targetKey] || map[targetKey].recordId === pending.recordId) {
          // A matching ID is not proof that the mirror is complete. Rewrite the
          // complete canonical compatibility record and verify the stored bytes.
          map[targetKey] = record;
          roleMirrored = writeVerified(input.roleStorageKey || "pacificEducationRoleActivityEvidenceV1", map);
        }
      } catch (_) { roleMirrored = false; }

      let reviewMirrored = false;
      try {
        const key = "pacificEducationActivityResponses";
        const raw = win.localStorage.getItem(key);
        const rows = raw == null || raw === "" ? [] : JSON.parse(raw);
        if (!Array.isArray(rows)) throw new Error("Teacher review queue is malformed.");
        const responseId = "pe-response-" + pending.recordId;
        const existingIndex = rows.findIndex(row => row && row.responseId === responseId);
        const row = Object.assign({}, input.reviewRow, {
          responseId,
          recordId: pending.recordId,
          eventId: pending.eventId,
          savedAt: pending.createdAt,
          evidenceStoreStatus: committed.status
        });
        if (existingIndex >= 0) {
          // Repair incomplete rows in place; never add a duplicate retry row.
          rows[existingIndex] = row;
          reviewMirrored = writeVerified(key, rows);
        } else if (rows.length < 500) {
          rows.push(row);
          reviewMirrored = writeVerified(key, rows);
        }
      } catch (_) { reviewMirrored = false; }

      let progressMirrored = true;
      if (input.progress) {
        try {
          const key = input.progress.storageKey || "pacificEducationStudentDailyActivityProgressV1";
          const raw = win.localStorage.getItem(key);
          const progress = raw == null || raw === "" ? {} : JSON.parse(raw);
          if (!progress || typeof progress !== "object" || Array.isArray(progress)) throw new Error("Daily progress map is malformed.");
          const p = input.progress;
          const progressKey = [
            p.learnerReference || "learner-pending",
            p.classReference || "class-pending",
            p.level || "level-pending",
            p.subject || "subject-pending",
            p.term || "term-pending",
            p.academicYear || "year-pending",
            String(p.day || 1),
            p.activityId || "activity-pending"
          ].join(":");
          // Rebuild the complete progress mirror even when its record ID matches;
          // stale or truncated fields must not be accepted as a successful mirror.
          progress[progressKey] = {
            completed: true, day: Number(p.day) || 1, subject: p.subject || "",
            activityId: p.activityId || "", reviewStatus: p.reviewStatus || "PENDING_TEACHER_REVIEW",
            learnerReference: p.learnerReference || "", classReference: p.classReference || "",
            level: p.level || "", term: p.term || "", recordId: pending.recordId
          };
          progressMirrored = writeVerified(key, progress);
        } catch (_) { progressMirrored = false; }
      }
      return { roleMirrored, reviewMirrored, progressMirrored,
        allMirrored: roleMirrored && reviewMirrored && progressMirrored };
    }

    async function saveRoleActivity(input) {
      if (!input || typeof input !== "object" || !input.record || !input.reviewRow ||
          typeof input.storageKey !== "string" || !input.storageKey.trim() ||
          typeof input.record.response !== "string" || !input.record.response.trim()) {
        throw fail("INVALID_ROLE_ACTIVITY", "The role-activity submission is incomplete.");
      }
      const runtime = win.PacificEducationEvidenceRuntime;
      if (!runtime || typeof runtime.start !== "function") {
        throw fail("EVIDENCE_RUNTIME_UNAVAILABLE", "Canonical evidence is unavailable; the activity was not confirmed.");
      }
      const readiness = await runtime.start();
      if (!readiness || readiness.ready !== true) {
        throw fail("EVIDENCE_MIGRATION_BLOCKED", "Existing evidence must be recovered before this activity can be saved.");
      }
      const pending = rolePending(input);
      const storeApi = win.PacificEducationEvidenceStore;
      const adapterApi = win.PacificEducationEvidenceAdapter;
      if (!storeApi || typeof storeApi.create !== "function" ||
          !adapterApi || typeof adapterApi.create !== "function") {
        throw fail("EVIDENCE_MODULE_UNAVAILABLE", "Canonical evidence modules are unavailable.");
      }
      const store = storeApi.create();
      try {
        const adapter = adapterApi.create({ store, crypto: win.crypto, Blob: win.Blob, atob: win.atob });
        const record = input.record;
        const committed = await adapter.submitActivity({
          recordId: pending.recordId,
          eventId: pending.eventId,
          mediaId: null,
          activityId: String(record.activityId || "role-activity"),
          recordType: "role-activity-evidence",
          response: record.response,
          audioDataUrl: "",
          questionText: record.title || record.activityId || "Role activity",
          createdAt: pending.createdAt,
          studentId: null,
          identityStatus: record.learnerIdentityStatus || "identity-not-available",
          classId: record.classReference || null,
          classLevel: record.level || null,
          subject: record.subject || null,
          term: record.term || null,
          day: record.day || null,
          type: "role-activity",
          activityTitle: record.title || "",
          curriculumContext: {
            countryCode: record.countryCode || null,
            classReference: record.classReference || null,
            level: record.level || null,
            subject: record.subject || null,
            term: record.term || null,
            role: record.role || null
          },
          reviewStatus: record.reviewStatus || "PENDING_TEACHER_REVIEW",
          score: null,
          assessed: false,
          passingScore: null,
          assessmentId: record.assignmentId || null
        });
        const mirrors = mirrorRoleActivity(input, pending, committed);
        if (mirrors.allMirrored) {
          try { win.sessionStorage.removeItem("paceduRoleActivityEvidencePendingV1"); } catch (_) {}
        }
        return Object.freeze({
          status: committed.status,
          ready: true,
          recordId: committed.recordId,
          revision: committed.revision,
          mirrors,
          legacyMirrored: mirrors.allMirrored
        });
      } finally {
        if (store && typeof store.close === "function") store.close();
      }
    }

    return Object.freeze({ save, saveRoleActivity });
  }

  return Object.freeze({ create });
});
