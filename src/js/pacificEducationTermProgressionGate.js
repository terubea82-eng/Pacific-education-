/*
 * Pacific Education — Term Progression Gate
 * Version 1.0.0
 * PROTOTYPE ONLY.
 *
 * Tracks owner-configured Term 1 prerequisite indicators (including
 * LANA/LANS prerequisites when officially mapped) and prevents the
 * prototype from treating Term 2 as complete until prerequisites
 * are covered.
 *
 * This file does NOT define or certify official Fiji curriculum content.
 */
(function(window, document) {
    "use strict";

    var VERSION = "1.1.0";
    var STORAGE_KEY = "pacificEducationTerm1Prerequisites";

    function copy(v) {
        return JSON.parse(JSON.stringify(v));
    }

    function readStore() {
        var raw;
        try {
            raw = localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            return { status: "unreadable", error: "TERM_PREREQUISITE_READ_FAILED", indicators: null };
        }
        if (raw === null || raw === "") return { status: "empty", indicators: [] };
        try {
            var parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.indicators)) {
                return { status: "unreadable", error: "TERM_PREREQUISITE_INVALID_SHAPE", indicators: null };
            }
            return { status: parsed.indicators.length ? "ready" : "empty", indicators: parsed.indicators };
        } catch (error) {
            return { status: "unreadable", error: "TERM_PREREQUISITE_INVALID_JSON", indicators: null };
        }
    }

    function storageStatus() {
        var state = readStore();
        return { status: state.status, error: state.error || null, prototype: true };
    }

    function getStore() {
        var state = readStore();
        return { indicators: state.indicators || [], storageStatus: state.status, storageError: state.error || null };
    }

    function saveStore(store) {
        var state = readStore();
        if (!state.indicators) return { success: false, error: state.error || "TERM_PREREQUISITE_RECOVERY_REQUIRED" };
        var serialized = JSON.stringify({ indicators: store.indicators });
        try {
            localStorage.setItem(STORAGE_KEY, serialized);
            if (localStorage.getItem(STORAGE_KEY) !== serialized) {
                return { success: false, error: "TERM_PREREQUISITE_READBACK_MISMATCH" };
            }
            return { success: true, store: store };
        } catch (error) {
            return { success: false, error: "TERM_PREREQUISITE_WRITE_FAILED" };
        }
    }

    function registerPrerequisite(input) {
        input = input || {};
        if (!input.indicatorId) {
            return { success: false, error: "indicatorId is required" };
        }

        var store = getStore();
        if (store.storageStatus === "unreadable") {
            return { success: false, error: store.storageError || "TERM_PREREQUISITE_RECOVERY_REQUIRED" };
        }
        var item = {
            indicatorId: String(input.indicatorId),
            level: input.level || null,
            subjectId: input.subjectId || null,
            term: input.term || "Term 1",
            prerequisiteType: input.prerequisiteType || "term-1-required",
            label: input.label || "Term 1 prerequisite",
            officialSourceStatus: input.officialSourceStatus || "unverified",
            prototype: true,
            productionEligible: false
        };

        var index = store.indicators.findIndex(function(x) {
            return x.indicatorId === item.indicatorId &&
                x.level === item.level &&
                x.subjectId === item.subjectId;
        });

        if (index >= 0) store.indicators[index] = item;
        else store.indicators.push(item);

        var saved = saveStore(store);
        if (!saved.success) return { success: false, error: saved.error };
        return { success: true, prerequisite: copy(item), prototype: true };
    }

    function list(filters) {
        filters = filters || {};
        var store = getStore();
        if (store.storageStatus === "unreadable") return [];
        return store.indicators.filter(function(item) {
            return (!filters.level || item.level === filters.level) &&
                (!filters.subjectId || item.subjectId === filters.subjectId) &&
                (!filters.term || item.term === filters.term);
        }).map(copy);
    }

    function getCoverage(item, studentId, classId) {
        var engine = window.PacificEducationCurriculumCoverageEngine;
        if (!engine || typeof engine.get !== "function") return null;
        return engine.get(item.indicatorId, studentId, classId) || null;
    }

    function evaluate(filters) {
        filters = filters || {};
        var studentId = filters.studentId || null;
        var roster = window.PacificEducationTeacherClassRosterContext;
        var ctx = roster && typeof roster.getContext === "function" ? roster.getContext() : null;
        var classId = filters.classId || (ctx && ctx.classId) || null;
        if (!classId) return { success:false, error:"Class Reference required", studentId:studentId, totalPrerequisites:0, coveredPrerequisites:0, remainingPrerequisites:0, missing:[], term2Ready:false, prototype:true, productionEligible:false };
        var prerequisiteStorage = storageStatus();
        if (prerequisiteStorage.status === "unreadable") {
            return { success: false, error: prerequisiteStorage.error, storageStatus: "unreadable", studentId: studentId, totalPrerequisites: null, coveredPrerequisites: null, remainingPrerequisites: null, missing: [], term2Ready: false, prototype: true, productionEligible: false };
        }
        var coverageEngine = window.PacificEducationCurriculumCoverageEngine;
        if (coverageEngine && typeof coverageEngine.storageStatus === "function" && coverageEngine.storageStatus().status === "unreadable") {
            return { success: false, error: "COVERAGE_STORAGE_RECOVERY_REQUIRED", storageStatus: "unreadable", studentId: studentId, totalPrerequisites: null, coveredPrerequisites: null, remainingPrerequisites: null, missing: [], term2Ready: false, prototype: true, productionEligible: false };
        }
        var prerequisites = list({
            level: filters.level,
            subjectId: filters.subjectId,
            term: "Term 1"
        });

        var covered = 0;
        var missing = [];

        prerequisites.forEach(function(item) {
            var record = getCoverage(item, studentId, classId);
            if (record && String(record.classId || "") !== String(classId)) record = null;
            if (record && record.status === "covered") covered++;
            else missing.push(copy(item));
        });

        return {
            success: true,
            storageStatus: prerequisiteStorage.status,
            studentId: studentId,
            totalPrerequisites: prerequisites.length,
            coveredPrerequisites: covered,
            remainingPrerequisites: missing.length,
            missing: missing,
            term2Ready: missing.length === 0,
            prototype: true,
            productionEligible: false
        };
    }

    function canEnterTerm2(filters) {
        return evaluate(filters).term2Ready === true;
    }

    function registerLanaLansPrerequisite(input) {
        input = input || {};
        input.prerequisiteType = "LANA-LANS-Term-1-prerequisite";
        input.label = input.label || "LANA/LANS Term 1 prerequisite";
        return registerPrerequisite(input);
    }

    function clear() {
        return { success: false, error: "TERM_PREREQUISITE_ARCHIVE_REQUIRED_BEFORE_CLEAR", prototype: true };
    }

    function validate() {
        var errors = [];
        var store = getStore();
        if (store.storageStatus === "unreadable") {
            return { valid: false, errors: [store.storageError || "TERM_PREREQUISITE_STORAGE_UNREADABLE"], prerequisiteCount: null, storageStatus: "unreadable", prototype: true };
        }
        store.indicators.forEach(function(item) {
            if (!item.indicatorId) errors.push("Missing indicatorId");
            if (item.term !== "Term 1") errors.push(item.indicatorId + ": prerequisite must be Term 1");
        });
        return {
            valid: errors.length === 0,
            errors: errors,
            prerequisiteCount: store.indicators.length,
            storageStatus: store.storageStatus,
            prototype: true
        };
    }

    window.PacificEducationTermProgressionGate = Object.freeze({
        name: "PacificEducationTermProgressionGate",
        version: VERSION,
        registerPrerequisite: registerPrerequisite,
        registerLanaLansPrerequisite: registerLanaLansPrerequisite,
        list: list,
        storageStatus: storageStatus,
        evaluate: evaluate,
        canEnterTerm2: canEnterTerm2,
        validate: validate,
        clear: clear
    });
})(window, document);
