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
    var ARCHIVE_KEY = "pacificEducationCurriculumCoverageArchive";
    var MAX_RECORDS = 5000;
    var STATES = ["not-started", "taught", "practised", "assessed", "covered"];
    var STAGE_TYPES = ["teach", "guided-practice", "independent-practice", "application", "check-assessment", "remedial-extension"];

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
            var data = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(data)) {
                return { success: false, records: [], error: "Stored curriculum coverage has an invalid shape" };
            }
            return { success: true, records: data };
        } catch (e) {
            return { success: false, records: [], error: "Unable to read valid curriculum coverage: " + String(e && e.message || e) };
        }
    }

    function readArchive() {
        try {
            var raw = window.localStorage.getItem(ARCHIVE_KEY);
            var data = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(data)) {
                return { success: false, records: [], error: "Stored curriculum coverage archive has an invalid shape" };
            }
            return { success: true, records: data };
        } catch (e) {
            return { success: false, records: [], error: "Unable to read curriculum coverage archive: " + String(e && e.message || e) };
        }
    }

    function sameRecord(a, b) {
        try { return JSON.stringify(a) === JSON.stringify(b); }
        catch (e) { return false; }
    }

    function save(records) {
        var active = records.slice();
        var overflow = active.length > MAX_RECORDS ? active.splice(0, active.length - MAX_RECORDS) : [];
        try {
            if (overflow.length) {
                var archive = readArchive();
                if (!archive.success) return archive;
                overflow.forEach(function(item) {
                    if (!archive.records.some(function(existing) { return sameRecord(existing, item); })) {
                        archive.records.push(item);
                    }
                });
                var archiveValue = JSON.stringify(archive.records);
                window.localStorage.setItem(ARCHIVE_KEY, archiveValue);
                if (window.localStorage.getItem(ARCHIVE_KEY) !== archiveValue) {
                    return { success: false, error: "Curriculum coverage archive verification failed" };
                }
            }

            var activeValue = JSON.stringify(active);
            window.localStorage.setItem(STORAGE_KEY, activeValue);
            if (window.localStorage.getItem(STORAGE_KEY) !== activeValue) {
                return { success: false, error: "Curriculum coverage storage verification failed" };
            }
            return { success: true };
        } catch (e) {
            return { success: false, error: "Unable to save curriculum coverage: " + String(e && e.message || e) };
        }
    }

    function find(records, indicatorId, studentId, classId) {
        return records.find(function(r) {
            return r.evidenceType !== "indicator-stage" && r.classId === String(classId || "") && r.indicatorId === indicatorId &&
                (r.studentId || null) === (studentId || null);
        });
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

        var loaded = load();
        if (!loaded.success) return { success: false, error: loaded.error };
        var records = loaded.records;
        var existing = find(records, input.indicatorId, input.studentId, classId);
        var isStage = input.evidenceType === "indicator-stage";
        var stageType = input.stageType || input.activityType || null;
        if (isStage && STAGE_TYPES.indexOf(stageType) < 0) {
            return { success: false, error: "Valid indicator stage type required" };
        }
        var now = new Date().toISOString();

        if (isStage) {
            var stageRecord = {
                indicatorId: input.indicatorId,
                classId: classId,
                studentId: input.studentId || null,
                firstRecordedAt: now,
                prototype: true,
                status: state,
                date: input.date || now,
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
            records.push(stageRecord);
            var stageSave = save(records);
            if (!stageSave.success) return { success: false, error: stageSave.error, record: copy(stageRecord) };
            return { success: true, record: copy(stageRecord), prototype: true };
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
        var saved = save(records);
        if (!saved.success) return { success: false, error: saved.error, record: copy(item) };

        return { success: true, record: copy(item), prototype: true };
    }

    function get(indicatorId, studentId, classId) {
        var loaded = load();
        if (!loaded.success) return null;
        var item = find(loaded.records, indicatorId, studentId, arguments[2]);
        return item ? copy(item) : null;
    }

    function list(filters) {
        filters = filters || {};
        var classId = getClassId(filters);
        var loaded = load();
        if (!loaded.success) return [];
        return loaded.records.filter(function(r) {
            return classId && r.classId === String(classId) &&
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
        var loaded = load();
        if (!loaded.success) {
            errors.push(loaded.error);
            return {
                valid: false,
                errors: errors,
                recordCount: 0,
                prototype: true
            };
        }
        loaded.records.forEach(function(r) {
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
            recordCount: loaded.records.length,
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
            get: get,
            list: list,
            summarize: summarize,
            getRemaining: getRemaining,
            validate: validate,
            reset: reset
        });
})(window);
