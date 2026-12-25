(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacificEducationTeacherCanonicalInboxModule = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function fail(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
  }

  function create(options) {
    const settings = options || {};
    const store = settings.store;
    const pageSize = settings.pageSize == null ? 100 : settings.pageSize;
    const maxRecords = settings.maxRecords == null ? 500 : settings.maxRecords;
    if (!store || typeof store.listEvidence !== "function" ||
        typeof store.listReviewEvents !== "function") {
      throw fail("CANONICAL_INBOX_STORE_UNAVAILABLE", "Canonical evidence and review-event readers are required.");
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100 ||
        !Number.isInteger(maxRecords) || maxRecords < pageSize || maxRecords > 5000) {
      throw fail("INVALID_INBOX_LIMIT", "Inbox page size must be 1–100 and maximum records 100–5000.");
    }

    function project(record) {
      if (!record || typeof record !== "object") return null;
      let row = record;
      let identityVerification = record.identityStatus || "not-verified";
      if (record.recordType === "legacy-import") {
        const sourceKey = record.legacySourceKey;
        if (sourceKey !== "pacificEducationActivityResponses" &&
            sourceKey !== "pacificEducationHomeSubmissions") return null;
        const payload = record.payload && record.payload.legacyRecord;
        if (!payload || typeof payload !== "object") return null;
        row = payload;
        identityVerification = record.payload.identityVerification || "unverified";
      } else if (record.recordType !== "daily-practice" &&
                 record.recordType !== "teacher-manual-answer" &&
                 record.sourceFeature !== "pacedu-learner-activity" &&
                 record.sourceFeature !== "pacedu-teacher-manual-answer") {
        return null;
      }
      const hasResponse = typeof row.response === "string" && row.response.length > 0;
      const hasAudio = !!(row.audioDataUrl || row.__paceduDeferredMedia ||
        (Array.isArray(record.mediaIds) && record.mediaIds.length));
      if (!hasResponse && !hasAudio) return null;
      return {
        recordId: record.recordId,
        revision: record.revision,
        eventId: record.eventId,
        createdAt: record.createdAt || row.date || row.savedAt || "",
        studentId: row.studentId || null,
        studentName: row.studentName || row.displayName || row.learnerNameOrReference || (row.curriculumContext && row.curriculumContext.learnerNameOrReference) || "",
        studentReference: row.studentReference || row.learnerReference || "",
        classId: row.classId || null,
        classLevel: row.classLevel || row.classLevelName || "",
        subject: row.subject || "",
        term: row.term || "",
        day: Number(row.day) || 0,
        activityType: row.type || row.recordType || "activity",
        questionText: row.questionText || row.question || "",
        response: row.response || "",
        hasAudio,
        identityVerification,
        teacherEnteredAnswer: record.recordType === "teacher-manual-answer" || record.teacherEnteredAnswer === true,
        responseSource: record.responseSource || null,
        teacherIdentityStatus: record.teacherIdentityStatus || (record.recordType === "teacher-manual-answer" ? "unverified-prototype-context" : null),
        legacySourceKey: record.legacySourceKey || null,
        reviewStatus: "pending-teacher-review",
        latestReviewEvent: null
      };
    }

    async function readPages(method, field) {
      const rows = [];
      let cursor = null;
      let truncated = false;
      do {
        const options = { limit: pageSize };
        if (cursor) options.afterRecordId = cursor;
        if (field === "events" && cursor) options.afterReviewEventId = cursor;
        const page = await method(options);
        if (!page || !Array.isArray(page[field])) {
          throw fail("CANONICAL_INBOX_INVALID_PAGE", "Canonical store returned an invalid inbox page.");
        }
        rows.push(...page[field]);
        cursor = page.nextCursor || null;
        if (rows.length >= maxRecords && page.hasMore) {
          truncated = true;
          break;
        }
      } while (cursor);
      return { rows: rows.slice(0, maxRecords), truncated };
    }

    async function load() {
      const evidence = await readPages(options => store.listEvidence(options), "records");
      const events = await readPages(options => store.listReviewEvents(options), "events");
      const projected = evidence.rows.map(project).filter(Boolean);
      const eventMap = new Map();
      events.rows.forEach(event => {
        if (!event || !event.evidenceRecordId) return;
        const current = eventMap.get(event.evidenceRecordId);
        if (!current || String(event.createdAt || "") > String(current.createdAt || "")) {
          eventMap.set(event.evidenceRecordId, event);
        }
      });
      projected.forEach(item => {
        const latest = eventMap.get(item.recordId) || null;
        if (latest) {
          item.latestReviewEvent = latest;
          item.reviewStatus = latest.action === "returned" ? "returned-for-more-work" :
            latest.action === "approved" ? "teacher-reviewed-approved" :
            latest.action === "marked" ? "teacher-marked" : "teacher-commented";
        }
      });
      projected.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return Object.freeze({
        status: "loaded",
        items: projected,
        evidenceTruncated: evidence.truncated,
        reviewsTruncated: events.truncated,
        readOnly: true
      });
    }

    return Object.freeze({ load });
  }

  return Object.freeze({ create });
});
