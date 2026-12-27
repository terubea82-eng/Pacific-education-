/*
 * Pacific Education — Curriculum Coverage Engine
 * Version 1.2.0
 * PROTOTYPE ONLY: browser storage is not production authority.
 *
 * Coverage writes are fail-closed, batched per storage key, and read-back
 * verified. Cross-tab transactions and production authorization remain
 * outside this localStorage prototype.
 */
(function(window) {
    "use strict";

    var VERSION = "1.2.0";
    var STORAGE_KEY = "pacificEducationCurriculumCoverage";
    var STATES = ["not-started", "taught", "practised", "assessed", "covered"];
    var STAGE_TYPES = ["teach", "guided-practice", "independent-practice", "application", "check-assessment", "remedial-extension"];

    function getClassId(input) {
        if (input && input.classId) return String(input.classId).trim();
        var roster = window.PacificEducationTeacherClassRosterContext;
        return roster && typeof roster.getClassId === "function" ? roster.getClassId() : null;
    }

    function copy(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function readState() {
        var raw;
        try {
            raw = window.localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            return { status: "unreadable", error: "COVERAGE_STORAGE_READ_FAILED", raw: null, records: null };
        }
        if (raw === null || raw === "") {
            return { status: "empty", raw: raw, records: [] };
        }
        try {
            var parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.some(function(item) {
                return !item || typeof item !== "object" || Array.isArray(item) ||
                    (item.classId !== undefined && item.classId !== null && typeof item.classId !== "string") ||
                    (item.indicatorId !== undefined && item.indicatorId !== null && typeof item.indicatorId !== "string");
            })) {
                return { status: "unreadable", error: "COVERAGE_STORAGE_INVALID_SHAPE", raw: raw, records: null };
            }
            return { status: parsed.length ? "ready" : "empty", raw: raw, records: parsed };
        } catch (error) {
            return { status: "unreadable", error: "COVERAGE_STORAGE_INVALID_JSON", raw: raw, records: null };
        }
    }

    function storageStatus() {
        var state = readState();
        return {
            status: state.status,
            error: state.error || null,
            recordCount: state.records ? state.records.length : null,
            prototype: true
        };
    }

    function find(records, indicatorId, studentId, classId) {
        return records.find(function(record) {
            return record.evidenceType !== "indicator-stage" &&
                record.classId === String(classId || "") &&
                record.indicatorId === indicatorId &&
                (record.studentId || null) === (studentId || null);
        });
    }

    function buildRecord(input, records, now) {
        var classId = getClassId(input);
        if (!classId) return { error: "Class Reference required" };
        if (!input.indicatorId) return { error: "indicatorId required" };

        var status = input.status || "taught";
        if (STATES.indexOf(status) < 0) return { error: "Valid coverage status required" };

        var isStage = input.evidenceType === "indicator-stage";
        var stageType = input.stageType || input.activityType || null;
        if (isStage && STAGE_TYPES.indexOf(stageType) < 0) {
            return { error: "Valid indicator stage type required" };
        }
        if (status === "covered" && input.teacherConfirmed !== true) {
            return { error: "Teacher confirmation is required for covered status" };
        }

        var existing = isStage ? null : find(records, input.indicatorId, input.studentId, classId);
        if (isStage) {
            return { record: {
                indicatorId: input.indicatorId,
                classId: classId,
                studentId: input.studentId || null,
                firstRecordedAt: now,
                prototype: true,
                status: status,
                date: input.date || now,
                assessmentId: input.assessmentId || null,
                level: input.level || null,
                subjectId: input.subjectId || null,
                term: input.term || null,
                activityId: input.activityId || null,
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
            }, append: true };
        }

        var item = existing ? copy(existing) : {
            indicatorId: input.indicatorId,
            classId: classId,
            studentId: input.studentId || null,
            firstRecordedAt: now,
            prototype: true
        };
        item.status = status;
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
        return { record: item, existing: existing };
    }

    function recordBatch(inputs) {
        if (!Array.isArray(inputs) || !inputs.length) {
            return { success: false, error: "At least one coverage record is required" };
        }
        var state = readState();
        if (!state.records) {
            return { success: false, error: state.error || "COVERAGE_STORAGE_RECOVERY_REQUIRED", storageStatus: state.status };
        }

        var records = copy(state.records);
        var results = [];
        var now = new Date().toISOString();
        for (var i = 0; i < inputs.length; i++) {
            var input = inputs[i] || {};
            var built = buildRecord(input, records, now);
            if (built.error) {
                return { success: false, error: built.error, failedIndex: i, storageStatus: state.status };
            }
            if (built.append) records.push(built.record);
            else if (built.existing) {
                var index = records.indexOf(built.existing);
                records[index] = built.record;
            } else records.push(built.record);
            results.push(copy(built.record));
        }

        var serialized;
        try {
            serialized = JSON.stringify(records);
            window.localStorage.setItem(STORAGE_KEY, serialized);
            var verified = window.localStorage.getItem(STORAGE_KEY);
            if (verified !== serialized) {
                return { success: false, error: "COVERAGE_STORAGE_READBACK_MISMATCH", storageStatus: "recovery-required" };
            }
            var parsed = JSON.parse(verified);
            if (!Array.isArray(parsed) || parsed.length !== records.length) {
                return { success: false, error: "COVERAGE_STORAGE_READBACK_INVALID", storageStatus: "recovery-required" };
            }
        } catch (error) {
            return { success: false, error: "COVERAGE_STORAGE_WRITE_FAILED", detail: String(error && error.message || error), storageStatus: "recovery-required" };
        }

        return { success: true, records: results, recordCount: records.length, prototype: true, storageStatus: records.length ? "ready" : "empty" };
    }

    function record(input) {
        var result = recordBatch([input || {}]);
        if (!result.success) return result;
        return { success: true, record: result.records[0], prototype: true };
    }

    function get(indicatorId, studentId, classId) {
        var state = readState();
        if (!state.records) return null;
        var item = find(state.records, indicatorId, studentId, classId);
        return item ? copy(item) : null;
    }

    function list(filters) {
        filters = filters || {};
        var state = readState();
        if (!state.records) return [];
        var classId = getClassId(filters);
        return state.records.filter(function(record) {
            return classId && record.classId === String(classId) &&
                (!filters.indicatorId || record.indicatorId === filters.indicatorId) &&
                (!filters.studentId || record.studentId === filters.studentId) &&
                (!filters.level || record.level === filters.level) &&
                (!filters.subjectId || record.subjectId === filters.subjectId) &&
                (!filters.term || record.term === filters.term) &&
                (!filters.status || record.status === filters.status);
        }).map(copy);
    }

    function summarize(filters) {
        var state = readState();
        if (!state.records) {
            return { success: false, storageStatus: "unreadable", error: state.error, totalIndicators: null, notStarted: null, taught: null, practised: null, assessed: null, covered: null, remaining: null, prototype: true };
        }
        var records = list(filters);
        var out = { success: true, storageStatus: state.status, totalIndicators: 0, notStarted: 0, taught: 0, practised: 0, assessed: 0, covered: 0, remaining: 0, prototype: true };
        var registry = window.PacificEducationCurriculumAlignmentRegistry;
        var indicators = registry && typeof registry.list === "function" ? registry.list(filters || {}) : [];
        out.totalIndicators = indicators.length;
        indicators.forEach(function(indicator) {
            var item = find(records, indicator.id, filters && filters.studentId, filters && filters.classId);
            if (!item) out.notStarted++;
            else if (item.status === "taught") out.taught++;
            else if (item.status === "practised") out.practised++;
            else if (item.status === "assessed") out.assessed++;
            else if (item.status === "covered") out.covered++;
            else out.notStarted++;
        });
        out.remaining = Math.max(0, out.totalIndicators - out.covered);
        return out;
    }

    function getRemaining(filters) {
        filters = filters || {};
        var state = readState();
        if (!state.records) return [];
        var registry = window.PacificEducationCurriculumAlignmentRegistry;
        if (!registry || typeof registry.list !== "function") return [];
        return registry.list(filters).filter(function(indicator) {
            var item = get(indicator.id, filters.studentId, filters.classId);
            return !item || item.status !== "covered";
        }).map(copy);
    }

    function validate() {
        var state = readState();
        if (!state.records) {
            return { valid: false, errors: [state.error || "Coverage storage unreadable"], recordCount: null, storageStatus: "unreadable", prototype: true };
        }
        var errors = [];
        state.records.forEach(function(record) {
            if (!record.classId) errors.push(record.indicatorId + ": Coverage record missing Class Reference");
            if (!record.indicatorId) errors.push("Coverage record missing indicatorId");
            if (STATES.indexOf(record.status) < 0) errors.push(record.indicatorId + ": invalid coverage status");
            if (record.status === "covered" && record.teacherConfirmed !== true) errors.push(record.indicatorId + ": covered record lacks teacher confirmation");
            if (record.productionEligible === true) errors.push(record.indicatorId + ": production eligibility cannot be granted here");
        });
        return { valid: errors.length === 0, errors: errors, recordCount: state.records.length, storageStatus: state.status, prototype: true };
    }

    function reset() {
        return { success: false, error: "COVERAGE_ARCHIVE_REQUIRED_BEFORE_RESET", prototype: true };
    }

    window.PacificEducationCurriculumCoverageEngine = Object.freeze({
        name: "PacificEducationCurriculumCoverageEngine",
        version: VERSION,
        states: STATES,
        record: record,
        recordBatch: recordBatch,
        storageStatus: storageStatus,
        get: get,
        list: list,
        summarize: summarize,
        getRemaining: getRemaining,
        validate: validate,
        reset: reset
    });
})(window);
