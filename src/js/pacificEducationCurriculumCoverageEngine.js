/*
 * Pacific Education — Curriculum Coverage Engine
 * Version 1.0.0
 *
 * Tracks prototype curriculum coverage without granting production
 * eligibility. Coverage is evidence-based and teacher-confirmed.
 */
(function(window) {
    "use strict";

    var VERSION = "1.1.0";
    var STORAGE_KEY = "pacificEducationCurriculumCoverage";
    var MAX_RECORDS = 5000;
    var STATES = ["not-started", "taught", "practised", "assessed", "covered"];
    var STAGE_TYPES = ["teach", "guided-practice", "independent-practice", "application", "check-assessment", "remedial-extension"];
    var activeBatchRecords = null;

    function getClassId(input) {
        if (input && input.classId) return String(input.classId).trim();
        var r = window.PacificEducationTeacherClassRosterContext;
        return r && typeof r.getClassId === "function" ? r.getClassId() : null;
    }

    function copy(v) {
        return JSON.parse(JSON.stringify(v));
    }

    function load() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw === null) return [];
            var data = JSON.parse(raw);
            if (!Array.isArray(data)) return null;
            /* Preserve malformed legacy data and fail closed instead of allowing
               find/list/validate consumers to throw or treat it as empty. */
            for (var i = 0; i < data.length; i++) {
                if (!data[i] || typeof data[i] !== "object" || Array.isArray(data[i])) return null;
                if (data[i].classId !== undefined && data[i].classId !== null && typeof data[i].classId !== "string") return null;
                if (data[i].indicatorId !== undefined && data[i].indicatorId !== null && typeof data[i].indicatorId !== "string") return null;
            }
            return data;
        } catch (e) {
            return null;
        }
    }

    function save(records) {
        try {
            /* Keep the complete history; never silently discard older evidence. */
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
            return true;
        } catch (e) {
            return false;
        }
    }

    function readStatus() {
        var records = load();
        return {
            readable: Array.isArray(records),
            recordCount: Array.isArray(records) ? records.length : null,
            error: Array.isArray(records) ? null : "COVERAGE_STORAGE_UNREADABLE",
            prototype: true
        };
    }

    function find(records, indicatorId, studentId, classId) {
        return records.find(function(r) {
            return r && typeof r === "object" && !Array.isArray(r) &&
                r.evidenceType !== "indicator-stage" && r.classId === String(classId || "") && r.indicatorId === indicatorId &&
                (r.studentId || null) === (studentId || null);
        });
    }

    function buildStageEventId(input, classId, stageType) {
        if (input.eventId !== undefined && input.eventId !== null && String(input.eventId).trim()) {
            return String(input.eventId).trim();
        }
        /* Deterministic identity: retries of the same activity/day reuse the
           same ID. A distinct attempt must supply a distinct assessmentId or activityId. */
        return "pacedu-stage:" + JSON.stringify([
            String(classId || ""),
            String(input.studentId || ""),
            String(input.subjectId || ""),
            String(input.term || ""),
            String(input.dayNumber || ""),
            String(input.activityId || ""),
            String(input.assessmentId || ""),
            String(input.indicatorId || ""),
            String(stageType || ""),
            String(input.date || "")
        ]);
    }

    function stagePayloadIdentity(record) {
        var payload = {};
        Object.keys(record || {}).sort().forEach(function(key) {
            if (key === "firstRecordedAt" || key === "updatedAt") return;
            payload[key] = record[key];
        });
        return JSON.stringify(payload);
    }

    function record(input) {
        input = input || {};
        var classId = getClassId(input);
        if (!classId) return { success: false, error: "Class Reference required" };
        if (!input.indicatorId) {
            return { success: false, error: "indicatorId required" };
        }

        var state = STATES.indexOf(input.status) >= 0 ?
            input.status : "taught";

        var records = activeBatchRecords || load();
        if (!Array.isArray(records)) {
            return { success: false, error: "COVERAGE_STORAGE_UNREADABLE", persisted: false, prototype: true };
        }
        var existing = find(records, input.indicatorId, input.studentId, classId);
        var isStage = input.evidenceType === "indicator-stage";
        var stageType = input.stageType || input.activityType || null;
        if (isStage && STAGE_TYPES.indexOf(stageType) < 0) {
            return { success: false, error: "Valid indicator stage type required" };
        }
        var now = new Date().toISOString();

        if (isStage) {
            var stageEventDate = input.date || now.slice(0, 10);
            var stageEventInput = Object.assign({}, input, { date: stageEventDate });
            var stageEventId = buildStageEventId(stageEventInput, classId, stageType);
            var stageRecord = {
                eventId: stageEventId,
                indicatorId: input.indicatorId,
                classId: classId,
                studentId: input.studentId || null,
                firstRecordedAt: now,
                prototype: true,
                status: state,
                date: stageEventDate,
                assessmentId: input.assessmentId || null,
                level: input.level || null,
                subjectId: input.subjectId || null,
                term: input.term || null,
                activityId: input.activityId || null,
                level: input.level || null,
                subjectId: input.subjectId || null,
                term: input.term || null,
                dayNumber: input.dayNumber || null,
                evidenceType: "indicator-stage",
                stageType: stageType,
                activityType: input.activityType || stageType,
                teacherConfirmed: input.teacherConfirmed === true,
                notes: input.notes || "",
                score: Number.isFinite(Number(input.score)) ? Number(input.score) : null,
                passingScore: Number.isFinite(Number(input.passingScore)) ? Number(input.passingScore) : null,
                productionEligible: false,
                updatedAt: now
            };
            var existingStage = records.find(function(item) {
                return item && item.evidenceType === "indicator-stage" && item.eventId === stageEventId;
            });
            if (existingStage) {
                if (stagePayloadIdentity(existingStage) !== stagePayloadIdentity(stageRecord)) {
                    return { success: false, error: "COVERAGE_EVENT_ID_CONFLICT", eventId: stageEventId, persisted: false, prototype: true };
                }
                return { success: true, record: copy(existingStage), duplicate: true, persisted: true, prototype: true };
            }
            records.push(stageRecord);
            if (!activeBatchRecords && !save(records)) {
                return { success: false, error: "COVERAGE_STORAGE_WRITE_FAILED", persisted: false, prototype: true };
            }
            return { success: true, record: copy(stageRecord), persisted: !activeBatchRecords, prototype: true };
        }

        var item = existing || {
            indicatorId: input.indicatorId,
            classId: classId,
            studentId: input.studentId || null,
            firstRecordedAt: now,
            prototype: true
        };

        item.status = state;
        item.date = input.date || now;
        item.assessmentId = input.assessmentId || item.assessmentId || null;
        item.level = input.level || item.level || null;
        item.subjectId = input.subjectId || item.subjectId || null;
        item.term = input.term || item.term || null;
        item.evidenceType = input.evidenceType || item.evidenceType || null;
        item.teacherConfirmed = input.teacherConfirmed === true;
        item.notes = input.notes || item.notes || "";
        item.productionEligible = false;
        item.updatedAt = now;

        if (state === "covered" && !item.teacherConfirmed) {
            return {
                success: false,
                error: "Teacher confirmation is required for covered status",
                record: copy(item)
            };
        }

        if (!existing) records.push(item);
        if (!activeBatchRecords && !save(records)) {
            return { success: false, error: "COVERAGE_STORAGE_WRITE_FAILED", persisted: false, record: copy(item), prototype: true };
        }

        return { success: true, record: copy(item), persisted: !activeBatchRecords, prototype: true };
    }

    /*
     * Synchronous localStorage batch: all mutations are prepared in memory,
     * then committed by one setItem call. This is not a cross-tab transaction
     * and is retained only as a prototype compatibility step before IndexedDB.
     */
    function recordBatch(inputs) {
        if (!Array.isArray(inputs) || !inputs.length) {
            return { success: false, error: "COVERAGE_BATCH_INPUT_REQUIRED", persisted: false, records: [], prototype: true };
        }
        if (activeBatchRecords) {
            return { success: false, error: "COVERAGE_BATCH_ALREADY_ACTIVE", persisted: false, records: [], prototype: true };
        }
        var records = load();
        if (!Array.isArray(records)) {
            return { success: false, error: "COVERAGE_STORAGE_UNREADABLE", persisted: false, records: [], prototype: true };
        }
        var results = [];
        activeBatchRecords = records;
        try {
            for (var i = 0; i < inputs.length; i++) {
                var result = record(inputs[i]);
                results.push(result);
                if (!result || result.success !== true) {
                    return {
                        success: false,
                        error: result && result.error ? result.error : "COVERAGE_BATCH_RECORD_FAILED",
                        failedIndex: i,
                        persisted: false,
                        records: results,
                        prototype: true
                    };
                }
            }
        } finally {
            activeBatchRecords = null;
        }
        if (!save(records)) {
            return { success: false, error: "COVERAGE_STORAGE_WRITE_FAILED", persisted: false, records: results, prototype: true };
        }
        return { success: true, persisted: true, records: results, recordCount: results.length, prototype: true };
    }

    function get(indicatorId, studentId, classId) {
        var records = load();
        if (!Array.isArray(records)) return null;
        var item = find(records, indicatorId, studentId, arguments[2]);
        return item ? copy(item) : null;
    }

    function list(filters) {
        filters = filters || {};
        var classId = getClassId(filters);
        var records = load();
        if (!Array.isArray(records)) return [];
        return records.filter(function(r) {
            return r && typeof r === "object" && !Array.isArray(r) && classId && r.classId === String(classId) &&
                (!filters.indicatorId || r.indicatorId === filters.indicatorId) &&
                (!filters.studentId || r.studentId === filters.studentId) &&
                (!filters.level || r.level === filters.level) &&
                (!filters.subjectId || r.subjectId === filters.subjectId) &&
                (!filters.term || r.term === filters.term) &&
                (!filters.status || r.status === filters.status);
        }).map(copy);
    }

    function summarize(filters) {
        var records = list(filters);
        var out = {
            totalIndicators: 0,
            notStarted: 0,
            taught: 0,
            practised: 0,
            assessed: 0,
            covered: 0,
            remaining: 0,
            prototype: true
        };

        var storageStatus = readStatus();
        out.storageReadable = storageStatus.readable;
        out.storageError = storageStatus.error;
        if (!storageStatus.readable) {
            out.totalIndicators = null;
            out.notStarted = null;
            out.taught = null;
            out.practised = null;
            out.assessed = null;
            out.covered = null;
            out.remaining = null;
            return out;
        }

        var reg = window.PacificEducationCurriculumAlignmentRegistry;
        var indicators = reg && typeof reg.list === "function" ?
            reg.list(filters || {}) : [];

        out.totalIndicators = indicators.length;

        indicators.forEach(function(indicator) {
            var item = find(records, indicator.id, filters && filters.studentId, filters && filters.classId);
            if (!item) {
                out.notStarted++;
                return;
            }

            if (item.status === "taught") out.taught++;
            else if (item.status === "practised") out.practised++;
            else if (item.status === "assessed") out.assessed++;
            else if (item.status === "covered") out.covered++;
            else out.notStarted++;
        });

        out.remaining = Math.max(
            0,
            out.totalIndicators - out.covered
        );

        return out;
    }

    function getRemaining(filters) {
        filters = filters || {};
        var reg = window.PacificEducationCurriculumAlignmentRegistry;
        if (!reg || typeof reg.list !== "function") return [];

        return reg.list(filters).filter(function(indicator) {
            var item = get(indicator.id, filters.studentId, filters.classId);
            return !item || item.status !== "covered";
        }).map(copy);
    }

    function validate() {
        var errors = [];
        var storedRecords = load();
        if (!Array.isArray(storedRecords)) {
            return { valid: false, errors: ["COVERAGE_STORAGE_UNREADABLE"], recordCount: null, prototype: true };
        }
        storedRecords.forEach(function(r) {
            if (!r || typeof r !== "object" || Array.isArray(r)) {
                errors.push("Coverage record has invalid shape");
                return;
            }
            if (!r.classId) errors.push(r.indicatorId + ": Coverage record missing Class Reference");
            if (!r.indicatorId) errors.push("Coverage record missing indicatorId");
            if (STATES.indexOf(r.status) < 0) {
                errors.push(r.indicatorId + ": invalid coverage status");
            }
            if (r.status === "covered" && r.teacherConfirmed !== true) {
                errors.push(r.indicatorId + ": covered record lacks teacher confirmation");
            }
            if (r.productionEligible === true) {
                errors.push(r.indicatorId + ": production eligibility cannot be granted here");
            }
        });

        return {
            valid: errors.length === 0,
            errors: errors,
            recordCount: storedRecords.length,
            prototype: true
        };
    }

    function reset() {
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch (e) {}
    }

    window.PacificEducationCurriculumCoverageEngine =
        Object.freeze({
            name: "PacificEducationCurriculumCoverageEngine",
            version: VERSION,
            states: STATES,
            record: record,
            recordBatch: recordBatch,
            readStatus: readStatus,
            get: get,
            list: list,
            summarize: summarize,
            getRemaining: getRemaining,
            validate: validate,
            reset: reset
        });
})(window);
