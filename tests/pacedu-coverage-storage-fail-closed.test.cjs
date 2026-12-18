const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationCurriculumCoverageEngine.js", "utf8");

function createEngine(options = {}) {
  const data = new Map();
  let writeCount = 0;
  const storage = {
    getItem(key) {
      if (options.readThrows) throw new Error("read blocked");
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      writeCount++;
      if (options.writeThrows) throw new Error("quota exceeded");
      data.set(key, String(value));
    },
    removeItem(key) { data.delete(key); }
  };
  const window = { localStorage: storage };
  vm.runInNewContext(source, { window, JSON, Date, Number, String, Object, Array });
  return { engine: window.PacificEducationCurriculumCoverageEngine, data, getWriteCount: () => writeCount };
}

const validInput = {
  classId: "class-1",
  indicatorId: "indicator-1",
  status: "taught",
  evidenceType: "daily-lesson"
};

test("unreadable storage is reported and new evidence fails closed", () => {
  const { engine } = createEngine({ readThrows: true });
  assert.equal(engine.readStatus().readable, false);
  assert.equal(engine.record(validInput).success, false);
  assert.equal(engine.record(validInput).error, "COVERAGE_STORAGE_UNREADABLE");
  assert.equal(engine.validate().valid, false);
});

test("malformed stored JSON is not treated as an empty history", () => {
  const { engine, data } = createEngine();
  data.set("pacificEducationCurriculumCoverage", "{not-json");
  assert.equal(engine.readStatus().readable, false);
  assert.equal(engine.record(validInput).error, "COVERAGE_STORAGE_UNREADABLE");
});

test("storage write failure is returned as a failed evidence write", () => {
  const { engine } = createEngine({ writeThrows: true });
  const result = engine.record(validInput);
  assert.equal(result.success, false);
  assert.equal(result.error, "COVERAGE_STORAGE_WRITE_FAILED");
  assert.equal(result.persisted, false);
});

test("history beyond 5000 records is preserved on the next write", () => {
  const { engine, data } = createEngine();
  const existing = Array.from({ length: 5001 }, (_, index) => ({
    indicatorId: "old-" + index,
    classId: "class-1",
    studentId: null,
    status: "taught",
    productionEligible: false
  }));
  data.set("pacificEducationCurriculumCoverage", JSON.stringify(existing));
  const result = engine.record(validInput);
  assert.equal(result.success, true);
  const stored = JSON.parse(data.get("pacificEducationCurriculumCoverage"));
  assert.equal(stored.length, 5002);
  assert.equal(stored[0].indicatorId, "old-0");
});

test("readStatus distinguishes an empty store from an unreadable store", () => {
  const { engine } = createEngine();
  assert.deepEqual(
    JSON.parse(JSON.stringify(engine.readStatus())),
    { readable: true, recordCount: 0, error: null, prototype: true }
  );
});


test("batch validation failure leaves the original store untouched", () => {
  const { engine, data, getWriteCount } = createEngine();
  const invalid = { ...validInput, indicatorId: "" };
  const result = engine.recordBatch([validInput, invalid]);
  assert.equal(result.success, false);
  assert.equal(result.failedIndex, 1);
  assert.equal(result.persisted, false);
  assert.equal(getWriteCount(), 0);
  assert.equal(data.size, 0);
});

test("valid evidence batch commits with exactly one storage write", () => {
  const { engine, data, getWriteCount } = createEngine();
  const result = engine.recordBatch([
    validInput,
    { ...validInput, indicatorId: "indicator-2", status: "practised" }
  ]);
  assert.equal(result.success, true);
  assert.equal(result.persisted, true);
  assert.equal(result.recordCount, 2);
  assert.equal(getWriteCount(), 1);
  assert.equal(JSON.parse(data.get("pacificEducationCurriculumCoverage")).length, 2);
});

test("batch storage quota failure reports no successful persistence", () => {
  const { engine, data, getWriteCount } = createEngine({ writeThrows: true });
  const result = engine.recordBatch([validInput]);
  assert.equal(result.success, false);
  assert.equal(result.error, "COVERAGE_STORAGE_WRITE_FAILED");
  assert.equal(result.persisted, false);
  assert.equal(getWriteCount(), 1);
  assert.equal(data.size, 0);
});


test("malformed array entries are unreadable and preserved without writes", () => {
  for (const malformed of [null, "not-a-record", [], 7]) {
    const { engine, data, getWriteCount } = createEngine();
    const raw = JSON.stringify([validInput, malformed]);
    data.set("pacificEducationCurriculumCoverage", raw);
    assert.equal(engine.readStatus().readable, false);
    assert.equal(engine.record({ ...validInput, indicatorId: "new-indicator" }).error, "COVERAGE_STORAGE_UNREADABLE");
    assert.equal(engine.validate().valid, false);
    assert.equal(engine.list({ classId: "class-1" }).length, 0);
    assert.equal(data.get("pacificEducationCurriculumCoverage"), raw);
    assert.equal(getWriteCount(), 0);
  }
});


const stageInput = {
  classId: "class-1",
  studentId: "student-1",
  indicatorId: "indicator-stage-1",
  status: "taught",
  evidenceType: "indicator-stage",
  stageType: "teach",
  activityId: "daily-lesson-1",
  subjectId: "math",
  term: "term-1",
  dayNumber: 1,
  date: "2026-12-16"
};

test("replaying the same stage event is idempotent and preserves one record", () => {
  const { engine, data, getWriteCount } = createEngine();
  const first = engine.record(stageInput);
  const writesAfterFirst = getWriteCount();
  const retry = engine.record(stageInput);
  assert.equal(first.success, true);
  assert.equal(retry.success, true);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.record.eventId, first.record.eventId);
  assert.equal(getWriteCount(), writesAfterFirst);
  assert.equal(JSON.parse(data.get("pacificEducationCurriculumCoverage")).length, 1);
});

test("reusing a stage event ID with a different payload is rejected", () => {
  const { engine, data, getWriteCount } = createEngine();
  const first = engine.record({ ...stageInput, eventId: "event-fixed-1" });
  const writesAfterFirst = getWriteCount();
  const conflict = engine.record({ ...stageInput, eventId: "event-fixed-1", notes: "different evidence payload" });
  assert.equal(first.success, true);
  assert.equal(conflict.success, false);
  assert.equal(conflict.error, "COVERAGE_EVENT_ID_CONFLICT");
  assert.equal(getWriteCount(), writesAfterFirst);
  assert.equal(JSON.parse(data.get("pacificEducationCurriculumCoverage")).length, 1);
});

test("deterministic stage identity is stable when no explicit event ID is supplied", () => {
  const { engine } = createEngine();
  const first = engine.record(stageInput);
  const second = engine.record({ ...stageInput });
  assert.equal(first.record.eventId, second.record.eventId);
});


test("summary exposes unreadable storage instead of zero progress", () => {
  const { engine } = createEngine({ readThrows: true });
  const summary = engine.summarize({ classId: "class-1" });
  assert.equal(summary.storageReadable, false);
  assert.equal(summary.storageError, "COVERAGE_STORAGE_UNREADABLE");
  assert.equal(summary.totalIndicators, null);
  assert.equal(summary.taught, null);
  assert.equal(summary.covered, null);
});


test("stage event without an explicit date gets a stable same-day retry identity", () => {
  const { engine, data } = createEngine();
  const input = { ...stageInput };
  delete input.date;
  const first = engine.record(input);
  const retry = engine.record({ ...input });
  assert.equal(first.success, true);
  assert.equal(retry.success, true);
  assert.equal(retry.duplicate, true);
  assert.equal(retry.record.eventId, first.record.eventId);
  assert.equal(JSON.parse(data.get("pacificEducationCurriculumCoverage")).length, 1);
});


function loadPilotReadiness(coverageReadable) {
  const target = { innerHTML: "" };
  const window = {
    PacificEducationCore: {},
    PacificEducationDailyCurriculumEngine: {},
    PacificEducationCurriculumAlignmentRegistry: {},
    PacificEducationAchievementIndicatorActivityMapper: {},
    PacificEducationCurriculumLessonRenderer: {},
    PacificEducationDailyProgressRecorder: {},
    PacificEducationCurriculumCoverageEngine: {
      readStatus() {
        return { readable: coverageReadable, error: coverageReadable ? null : "COVERAGE_STORAGE_UNREADABLE" };
      }
    },
    PacificEducationStudentProgressDashboardUI: {},
    PacificEducationTeacherClassDashboardUI: {},
    PacificEducationAssessmentBridge: {},
    PacificEducationHomeSubmission: {},
    PacificEducationPilotUserWorkspaces: {}
  };
  const document = { readyState: "complete", getElementById() { return target; } };
  vm.runInNewContext(
    fs.readFileSync("src/js/pacificEducationPilotConnectionReadiness.js", "utf8"),
    { window, document },
    { filename: "pacificEducationPilotConnectionReadiness.js" }
  );
  return { readiness: window.PacificEducationPilotConnectionReadiness.check(), target };
}

test("pilot connection readiness blocks when curriculum coverage storage is unreadable", () => {
  const { readiness, target } = loadPilotReadiness(false);
  assert.equal(readiness.ready, false);
  assert.equal(readiness.coverageStorageStatus.readable, false);
  assert.match(target.innerHTML, /Curriculum evidence storage is not readable/);
});

test("pilot connection readiness passes its storage gate only for a readable store", () => {
  const { readiness } = loadPilotReadiness(true);
  assert.equal(readiness.coverageStorageStatus.readable, true);
  assert.equal(readiness.ready, true);
});
