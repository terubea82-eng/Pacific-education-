"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadEngine(initial, options) {
  options = options || {};
  const values = new Map(Object.entries(initial || {}));
  let writes = 0;
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      writes++;
      if (options.failWrite) throw new Error("quota exceeded");
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  const window = {
    localStorage: storage,
    PacificEducationTeacherClassRosterContext: { getClassId() { return "class-1"; } },
    PacificEducationCurriculumAlignmentRegistry: { list() { return [{ id: "ind-1" }, { id: "ind-2" }]; } }
  };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationCurriculumCoverageEngine.js", "utf8"), { window, console });
  return { engine: window.PacificEducationCurriculumCoverageEngine, values, storage, writes: () => writes };
}

test("malformed coverage data is reported unreadable and preserved byte-for-byte", () => {
  const raw = "{broken coverage";
  const { engine, values, writes } = loadEngine({ pacificEducationCurriculumCoverage: raw });
  assert.equal(engine.storageStatus().status, "unreadable");
  const result = engine.record({ indicatorId: "ind-1", classId: "class-1" });
  assert.equal(result.success, false);
  assert.equal(values.get("pacificEducationCurriculumCoverage"), raw);
  assert.equal(writes(), 0);
});


test("coverage storage with invalid class or indicator identity types is rejected and preserved", () => {
  for (const malformed of [
    [{ classId: 42, indicatorId: "ind-1", status: "taught" }],
    [{ classId: "class-1", indicatorId: { value: "ind-1" }, status: "taught" }]
  ]) {
    const raw = JSON.stringify(malformed);
    const { engine, values, writes } = loadEngine({ pacificEducationCurriculumCoverage: raw });
    assert.equal(engine.storageStatus().status, "unreadable");
    assert.equal(engine.storageStatus().error, "COVERAGE_STORAGE_INVALID_SHAPE");
    const result = engine.record({ indicatorId: "ind-2", classId: "class-1" });
    assert.equal(result.success, false);
    assert.equal(values.get("pacificEducationCurriculumCoverage"), raw);
    assert.equal(writes(), 0);
  }
});

test("empty coverage storage is distinct from unreadable storage", () => {
  const { engine } = loadEngine();
  assert.equal(engine.storageStatus().status, "empty");
  assert.equal(engine.storageStatus().recordCount, 0);
});

test("recordBatch validates all entries before a single write", () => {
  const { engine, writes } = loadEngine();
  const result = engine.recordBatch([
    { indicatorId: "ind-1", classId: "class-1", status: "taught" },
    { indicatorId: "", classId: "class-1", status: "taught" }
  ]);
  assert.equal(result.success, false);
  assert.equal(writes(), 0);
});

test("recordBatch persists the whole batch and verifies the stored result", () => {
  const { engine, values, writes } = loadEngine();
  const result = engine.recordBatch([
    { indicatorId: "ind-1", classId: "class-1", status: "taught" },
    { indicatorId: "ind-2", classId: "class-1", status: "practised" }
  ]);
  assert.equal(result.success, true);
  assert.equal(result.records.length, 2);
  assert.equal(writes(), 1);
  assert.equal(JSON.parse(values.get("pacificEducationCurriculumCoverage")).length, 2);
  assert.equal(engine.storageStatus().status, "ready");
});

test("storage quota failure is returned and never reported as a successful record", () => {
  const { engine, writes } = loadEngine({}, { failWrite: true });
  const result = engine.record({ indicatorId: "ind-1", classId: "class-1" });
  assert.equal(result.success, false);
  assert.equal(writes(), 1);
});

test("reset refuses to remove evidence until an archive workflow is available", () => {
  const raw = JSON.stringify([{ indicatorId: "ind-1", classId: "class-1", status: "taught" }]);
  const { engine, values } = loadEngine({ pacificEducationCurriculumCoverage: raw });
  const result = engine.reset();
  assert.equal(result.success, false);
  assert.equal(values.get("pacificEducationCurriculumCoverage"), raw);
});


function loadDailyRecorder(batchResult) {
  const values = new Map();
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  let events = 0;
  let firebaseCalls = 0;
  const document = {
    readyState: "complete",
    head: { appendChild() {} },
    getElementById() { return null; },
    createElement() { return { id: "", src: "", async: false }; },
    addEventListener() {},
    dispatchEvent() { events++; return true; }
  };
  const window = {
    localStorage: storage,
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "class-1"; },
      getClass() { return { level: "Class 1" }; }
    },
    PacificEducationStudentCoverageContext: { getStudentId() { return "student-1"; } },
    PacificEducationCurriculumDailyLessonsBridge: {
      generateDailyLesson() { return { success: true, lesson: { learningAreas: [{ id: "ind-1" }] } }; }
    },
    PacificEducationCurriculumCoverageEngine: {
      record() { return { success: true }; },
      recordBatch() { return batchResult; }
    },
    PacificEducationFirebase: {
      saveProgress() { firebaseCalls++; return Promise.resolve({ success: true }); }
    }
  };
  function CustomEvent(type, init) { this.type = type; this.detail = init && init.detail; }
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationDailyProgressRecorder.js", "utf8"), {
    window, document, localStorage: storage, CustomEvent, console, Number, String, Date, Promise
  });
  return { recorder: window.PacificEducationDailyProgressRecorder, events: () => events, firebaseCalls: () => firebaseCalls };
}

test("daily recorder emits no completion event and performs no Firebase sync when batch persistence fails", () => {
  const { recorder, events, firebaseCalls } = loadDailyRecorder({
    success: false,
    error: "COVERAGE_STORAGE_WRITE_FAILED",
    storageStatus: "recovery-required"
  });
  const result = recorder.record({ evidenceType: "daily-lesson-completion" });
  assert.equal(result.success, false);
  assert.equal(events(), 0);
  assert.equal(firebaseCalls(), 0);
});

test("daily recorder dispatches completion only after a successful verified batch", () => {
  const { recorder, events, firebaseCalls } = loadDailyRecorder({
    success: true,
    records: [{ indicatorId: "ind-1" }]
  });
  const result = recorder.record({ evidenceType: "daily-lesson-completion" });
  assert.equal(result.success, true, JSON.stringify(result));
  assert.equal(events(), 2);
  assert.equal(firebaseCalls(), 1);
});


test("term progression fails closed when prerequisite storage is malformed", () => {
  const values = new Map([["pacificEducationTerm1Prerequisites", "{invalid prerequisites"]]);
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const window = {
    localStorage: storage,
    PacificEducationTeacherClassRosterContext: { getContext() { return { classId: "class-1" }; } },
    PacificEducationCurriculumCoverageEngine: { storageStatus() { return { status: "empty" }; }, get() { return null; } }
  };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationTermProgressionGate.js", "utf8"), {
    window, document: {}, localStorage: storage, console
  });
  const gate = window.PacificEducationTermProgressionGate;
  assert.equal(gate.storageStatus().status, "unreadable");
  assert.equal(gate.evaluate({ classId: "class-1" }).success, false);
  assert.equal(gate.canEnterTerm2({ classId: "class-1" }), false);
  assert.equal(gate.registerPrerequisite({ indicatorId: "ind-1" }).success, false);
  assert.equal(gate.clear().success, false);
  assert.equal(values.get("pacificEducationTerm1Prerequisites"), "{invalid prerequisites");
});


test("term progression checks coverage against the selected class reference", () => {
  const values = new Map([["pacificEducationTerm1Prerequisites", JSON.stringify({
    indicators: [{ indicatorId: "ind-1", level: null, subjectId: null, term: "Term 1" }]
  })]]);
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const window = {
    localStorage: storage,
    PacificEducationTeacherClassRosterContext: { getContext() { return { classId: "class-1" }; } },
    PacificEducationCurriculumCoverageEngine: {
      storageStatus() { return { status: "ready" }; },
      get(indicatorId, studentId, classId) {
        return classId === "class-1" ? { classId: "class-1", status: "covered" } : null;
      }
    }
  };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationTermProgressionGate.js", "utf8"), {
    window, document: {}, localStorage: storage, console
  });
  const result = window.PacificEducationTermProgressionGate.evaluate({ classId: "class-1" });
  assert.equal(result.success, true);
  assert.equal(result.coveredPrerequisites, 1);
  assert.equal(result.term2Ready, true);
});

test("term progression blocks when coverage evidence storage is unreadable", () => {
  const values = new Map([["pacificEducationTerm1Prerequisites", JSON.stringify({ indicators: [{ indicatorId: "ind-1", term: "Term 1" }] })]]);
  const storage = { getItem(key) { return values.get(key) || null; }, setItem(key, value) { values.set(key, String(value)); } };
  const window = {
    localStorage: storage,
    PacificEducationTeacherClassRosterContext: { getContext() { return { classId: "class-1" }; } },
    PacificEducationCurriculumCoverageEngine: { storageStatus() { return { status: "unreadable" }; }, get() { return null; } }
  };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationTermProgressionGate.js", "utf8"), {
    window, document: {}, localStorage: storage, console
  });
  const result = window.PacificEducationTermProgressionGate.evaluate({ classId: "class-1" });
  assert.equal(result.success, false);
  assert.equal(result.term2Ready, false);
  assert.equal(window.PacificEducationTermProgressionGate.canEnterTerm2({ classId: "class-1" }), false);
});
