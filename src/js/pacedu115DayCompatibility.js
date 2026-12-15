/*
 * PacEdu 115-day compatibility adapter.
 *
 * Read-only boundary between the new instructional calendar and legacy
 * progress records. This module does not write storage, migrate records,
 * infer an academic year, or connect itself to runtime progress writers.
 */
(function (root, factory) {
  "use strict";
  var api = factory(
    typeof module === "object" && module.exports
      ? require("./paceduInstructionalCalendar.js")
      : root.PacEduInstructionalCalendar
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacEdu115DayCompatibility = api;
})(typeof window !== "undefined" ? window : this, function (calendar) {
  "use strict";

  var CALENDAR_VERSION = "pacedu-115-v1";
  var REQUIRED_NEW_FIELDS = Object.freeze([
    "eventId", "academicYearId", "termId", "dayOfTerm",
    "instructionalDayNumber", "classId", "studentId",
    "subjectId", "activityId", "occurredAt", "provenance"
  ]);

  function isObject(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }

  function copyJson(value) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (error) {
      return null;
    }
  }

  function nonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function validateNewEvent(record) {
    if (!isObject(record)) return { valid: false, reason: "NOT_AN_OBJECT" };
    if (record.schemaVersion !== 1) return { valid: false, reason: "UNSUPPORTED_SCHEMA_VERSION" };
    if (record.calendarVersion !== CALENDAR_VERSION) return { valid: false, reason: "UNSUPPORTED_CALENDAR_VERSION" };

    for (var i = 0; i < REQUIRED_NEW_FIELDS.length; i += 1) {
      var field = REQUIRED_NEW_FIELDS[i];
      if (field === "dayOfTerm" || field === "instructionalDayNumber") continue;
      if (!nonEmptyString(record[field])) return { valid: false, reason: "MISSING_" + field.toUpperCase() };
    }

    if (!Number.isInteger(record.dayOfTerm)) return { valid: false, reason: "INVALID_DAY_OF_TERM" };
    if (!Number.isInteger(record.instructionalDayNumber) ||
        !calendar.isValidDay(record.instructionalDayNumber)) {
      return { valid: false, reason: "INVALID_INSTRUCTIONAL_DAY" };
    }

    var expected = calendar.getDayNumber(record.termId, record.dayOfTerm);
    if (expected === null || expected !== record.instructionalDayNumber) {
      return { valid: false, reason: "CALENDAR_POSITION_MISMATCH" };
    }

    if (!Number.isFinite(Date.parse(record.occurredAt))) {
      return { valid: false, reason: "INVALID_OCCURRED_AT" };
    }

    return { valid: true, reason: null };
  }

  function classifyRecord(record) {
    var snapshot = copyJson(record);
    if (snapshot === null) {
      return { classification: "manual-review", reason: "UNSERIALIZABLE_RECORD", record: null };
    }

    if (!isObject(snapshot)) {
      return { classification: "manual-review", reason: "INVALID_RECORD_SHAPE", record: snapshot };
    }

    // Only explicit, fully identified new events belong to the 115-day calendar.
    var hasNewCalendarMarkers = Object.prototype.hasOwnProperty.call(snapshot, "calendarVersion") ||
      Object.prototype.hasOwnProperty.call(snapshot, "instructionalDayNumber") ||
      (snapshot.schemaVersion === 1 && Object.prototype.hasOwnProperty.call(snapshot, "eventId"));
    if (hasNewCalendarMarkers) {
      var validation = validateNewEvent(snapshot);
      return {
        classification: validation.valid ? "new-115-day-event" : "manual-review",
        reason: validation.reason,
        record: snapshot
      };
    }

    // Legacy values, including day 1–115, remain legacy. Never infer a new calendar.
    if (Number.isInteger(snapshot.day) && snapshot.day >= 1 && snapshot.day <= 365) {
      return { classification: "legacy-365-history", reason: "LEGACY_FORMAT_PRESERVED", record: snapshot };
    }

    if (Number.isInteger(snapshot.dayNumber) && snapshot.dayNumber >= 1 && snapshot.dayNumber <= 365) {
      return { classification: "legacy-365-history", reason: "LEGACY_FORMAT_PRESERVED", record: snapshot };
    }

    return { classification: "manual-review", reason: "AMBIGUOUS_OR_UNRECOGNIZED_RECORD", record: snapshot };
  }

  function inspectCollection(records) {
    if (!Array.isArray(records)) {
      return { validCollection: false, records: [], counts: { legacy: 0, current: 0, review: 1 } };
    }

    var inspected = records.map(classifyRecord);
    var counts = { legacy: 0, current: 0, review: 0 };
    inspected.forEach(function (item) {
      if (item.classification === "legacy-365-history") counts.legacy += 1;
      else if (item.classification === "new-115-day-event") counts.current += 1;
      else counts.review += 1;
    });

    return { validCollection: true, records: inspected, counts: counts };
  }


  // Inspect only the repository's observed localStorage containers. This is
  // deliberately read-only: it never enumerates, rewrites, repairs, or clears.
  var STORAGE_COLLECTIONS = Object.freeze([
    "pacificEducationActivityResponses",
    "pacificEducationHomeSubmissions",
    "pacificEducationOfflineProgressQueue",
    "pacificEducationRoleActivityEvidenceV1"
  ]);

  function inspectStorageSnapshot(storage) {
    if (!storage || typeof storage.getItem !== "function") {
      return { validStorage: false, stores: {}, counts: { legacy: 0, current: 0, review: 1 } };
    }

    var stores = {};
    var totals = { legacy: 0, current: 0, review: 0 };

    function addCollection(key, raw) {
      if (raw === null || raw === undefined) {
        stores[key] = { status: "absent", counts: { legacy: 0, current: 0, review: 0 }, records: [] };
        return;
      }
      var parsed;
      try { parsed = JSON.parse(raw); }
      catch (error) {
        stores[key] = { status: "unreadable", reason: "INVALID_JSON", counts: { legacy: 0, current: 0, review: 1 }, records: [] };
        totals.review += 1;
        return;
      }
      if (!Array.isArray(parsed)) {
        stores[key] = { status: "manual-review", reason: "EXPECTED_ARRAY_CONTAINER", counts: { legacy: 0, current: 0, review: 1 }, records: [] };
        totals.review += 1;
        return;
      }
      var result = inspectCollection(parsed);
      stores[key] = { status: "read", counts: result.counts, records: result.records };
      totals.legacy += result.counts.legacy;
      totals.current += result.counts.current;
      totals.review += result.counts.review;
    }

    var coreRaw;
    try { coreRaw = storage.getItem("pacificEducationCoreState"); }
    catch (error) {
      stores.pacificEducationCoreState = { status: "unreadable", reason: "STORAGE_READ_FAILED", counts: { legacy: 0, current: 0, review: 1 }, records: [] };
      totals.review += 1;
      coreRaw = undefined;
    }
    if (coreRaw !== undefined) {
      if (coreRaw === null) {
        stores.pacificEducationCoreState = { status: "absent", counts: { legacy: 0, current: 0, review: 0 }, records: [] };
      } else {
        try {
          var core = JSON.parse(coreRaw);
          if (!isObject(core) || !Array.isArray(core.learningHistory)) {
            stores.pacificEducationCoreState = { status: "manual-review", reason: "CORE_STATE_OR_HISTORY_SHAPE", counts: { legacy: 0, current: 0, review: 1 }, records: [] };
            totals.review += 1;
          } else {
            var history = inspectCollection(core.learningHistory);
            stores.pacificEducationCoreState = { status: "read", field: "learningHistory", counts: history.counts, records: history.records };
            totals.legacy += history.counts.legacy;
            totals.current += history.counts.current;
            totals.review += history.counts.review;
          }
        } catch (error) {
          stores.pacificEducationCoreState = { status: "unreadable", reason: "INVALID_JSON", counts: { legacy: 0, current: 0, review: 1 }, records: [] };
          totals.review += 1;
        }
      }
    }

    STORAGE_COLLECTIONS.forEach(function (key) {
      var raw;
      try { raw = storage.getItem(key); }
      catch (error) {
        stores[key] = { status: "unreadable", reason: "STORAGE_READ_FAILED", counts: { legacy: 0, current: 0, review: 1 }, records: [] };
        totals.review += 1;
        return;
      }
      addCollection(key, raw);
    });

    // The role daily progress key is an object map in the inspected code, not
    // an event array. Do not reinterpret its keyed entries as calendar events.
    var roleDailyKey = "pacificEducationStudentDailyActivityProgressV1";
    try {
      var roleDailyRaw = storage.getItem(roleDailyKey);
      if (roleDailyRaw === null) {
        stores[roleDailyKey] = { status: "absent", counts: { legacy: 0, current: 0, review: 0 }, records: [] };
      } else {
        var roleDaily = JSON.parse(roleDailyRaw);
        stores[roleDailyKey] = {
          status: isObject(roleDaily) ? "manual-review" : "unreadable",
          reason: isObject(roleDaily) ? "KEYED_PROGRESS_MAP_NOT_EVENT_ARRAY" : "EXPECTED_OBJECT_MAP",
          counts: { legacy: 0, current: 0, review: 1 },
          records: []
        };
        totals.review += 1;
      }
    } catch (error) {
      stores[roleDailyKey] = { status: "unreadable", reason: "INVALID_JSON_OR_STORAGE_READ", counts: { legacy: 0, current: 0, review: 1 }, records: [] };
      totals.review += 1;
    }

    return { validStorage: true, stores: stores, counts: totals, readOnly: true };
  }

  return Object.freeze({
    version: "1.0.0",
    calendarVersion: CALENDAR_VERSION,
    classifyRecord: classifyRecord,
    validateNewEvent: validateNewEvent,
    inspectCollection: inspectCollection,
    inspectStorageSnapshot: inspectStorageSnapshot
  });
});
