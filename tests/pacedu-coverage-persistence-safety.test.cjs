"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const engineSource = fs.readFileSync(path.join(__dirname, "../src/js/pacificEducationCurriculumCoverageEngine.js"), "utf8");
const recorderSource = fs.readFileSync(path.join(__dirname, "../src/js/pacificEducationDailyProgressRecorder.js"), "utf8");

function storageHarness(options = {}) {
  const values = new Map();
  const writes = [];
  let writeNumber = 0;
  const failAt = new Set(options.failAt || []);
  const storage = {
    getItem(key) {
      if (options.failRead) throw new Error("synthetic storage read failure");
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      writeNumber += 1;
      if (failAt.has(writeNumber)) throw new Error("synthetic quota exceeded");
      writes.push({ key, value: String(value) });
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  return { values, writes, storage, get writeCount() { return writeNumber; } };
}

function engineHarness(options = {}) {
  const h = storageHarness(options);
  const window = { localStorage: h.storage };
  vm.runInNewContext(engineSource, { window, Date, Number, String, JSON, Math, Array, Object });
  return { ...h, api: window.PacificEducationCurriculumCoverageEngine };
}

function recorderHarness(options = {}) {
  const h = storageHarness(options);
  const events = [];
  const firebaseCalls = [];
  const document = {\n    readyState: "loading",\n    addEventListener() {},\n    dispatchEvent(event) { events.push(event); }\n  };
  class FakeCustomEvent {
    constructor(type, init) { this.type = type; this.detail = init && init.detail; }
  }
  const window = {
    localStorage: h.storage,
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "synthetic-class"; },
      getClass() { return { level: "Class 1" }; }
    },
    PacificEducationStudentCoverageContext: { getStudentId() { return "synthetic-student"; } },
    PacificEducationCurriculumDailyLessonsBridge: {
      generateDailyLesson() {
        return { success: true, lesson: { learningAreas: [{ indicator: { id: "synthetic-indicator" } }] } };
      }
    },
    PacificEducationFirebase: {
      saveProgress(payload) { firebaseCalls.push(payload); return Promise.resolve(); }
    }
  };
  const context = {
    window, document, localStorage: h.storage, CustomEvent: FakeCustomEvent,
    Date, Number, String, JSON, Math, Array, Object, console
  };
  vm.runInNewContext(engineSource, context);
  vm.runInNewContext(recorderSource, context);
  return { ...h, events, firebaseCalls, api: window.PacificEducationDailyProgressRecorder };
}

const STORAGE_KEY = "pacificEducationCurriculumCoverage";
const ARCHIVE_KEY = "pacificEducationCurriculumCoverageArchive";

test("coverage history beyond 5,000 is retained in active history plus verified archive", () => {
  const h = engineHarness();
  const original = Array.from({ length: 5000 }, (_, i) => ({
    indicatorId: "old-" + i, classId: "synthetic-class", studentId: "synthetic-student",
    status: "taught", prototype: true, productionEligible: false
  }));
  h.values.set(STORAGE_KEY, JSON.stringify(original));
  const result = h.api.record({
    indicatorId: "new-indicator", classId: "synthetic-class",
    studentId: "synthetic-student", status: "taught"
  });
  assert.equal(result.success, true);
  const active = JSON.parse(h.values.get(STORAGE_KEY) || "[]");
  const archive = JSON.parse(h.values.get(ARCHIVE_KEY) || "[]");
  assert.equal(active.length + archive.length, 5001,
    "archiving must not silently discard any historical evidence");
  assert.equal(active.some(x => x.indicatorId === "new-indicator") || archive.some(x => x.indicatorId === "new-indicator"), true);
  assert.equal(active.some(x => x.indicatorId === "old-0") || archive.some(x => x.indicatorId === "old-0"), true);
});

test("malformed coverage history is preserved byte-for-byte and blocks recording", () => {
  const malformed = '{"broken":';
  const h = engineHarness();
  h.values.set(STORAGE_KEY, malformed);
  const result = h.api.record({
    indicatorId: "new-indicator", classId: "synthetic-class",
    studentId: "synthetic-student", status: "taught"
  });
  assert.equal(result.success, false);
  assert.equal(h.values.get(STORAGE_KEY), malformed);
  assert.equal(h.writes.length, 0);
});

test("coverage storage quota failure is returned as an unsuccessful record", () => {
  const h = engineHarness({ failAt: [1] });
  const result = h.api.record({
    indicatorId: "synthetic-indicator", classId: "synthetic-class",
    studentId: "synthetic-student", status: "taught"
  });
  assert.equal(result.success, false);
  assert.equal(h.values.has(STORAGE_KEY), false);
});

for (const failedWrite of [1, 2]) {
  test("daily progress does not report completion when evidence write " + failedWrite + " fails", () => {
    const h = recorderHarness({ failAt: [failedWrite] });
    const result = h.api.completeDailyLesson({
      classId: "synthetic-class", studentId: "synthetic-student",
      subjectId: "English", term: "Term 1", dayNumber: 1
    });
    assert.equal(result.success, false);
    assert.equal(h.events.some(e => e.type === "pacificEducationDailyProgressRecorded"), false);
    assert.equal(h.firebaseCalls.length, 0);
  });
}

test("daily progress reports completion only after all required evidence writes succeed", () => {
  const h = recorderHarness();
  const result = h.api.completeDailyLesson({
    classId: "synthetic-class", studentId: "synthetic-student",
    subjectId: "English", term: "Term 1", dayNumber: 1
  });
  assert.equal(result.success, true);
  assert.equal(h.events.some(e => e.type === "pacificEducationDailyProgressRecorded"), true);
  assert.equal(h.firebaseCalls.length, 0,
    "the isolated regression harness must never invoke Firebase");
});

test("assessment result remains separately represented when evidence persistence fails", () => {
  const h = recorderHarness({ failAt: [1] });
  const result = h.api.recordAssessed({
    classId: "synthetic-class", studentId: "synthetic-student",
    subjectId: "English", term: "Term 1", dayNumber: 1,
    score: 40, passingScore: 60
  });
  assert.equal(result.success, false);
  assert.equal(result.assessment.score, 40);
  assert.equal(result.assessment.passed, false);
  assert.equal(h.events.some(e => e.type === "pacificEducationDailyProgressRecorded"), false);
  assert.equal(h.firebaseCalls.length, 0);
});
