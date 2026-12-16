const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationCurriculumCoverageEngine.js", "utf8");

function createEngine(options = {}) {
  const data = new Map();
  const storage = {
    getItem(key) {
      if (options.readThrows) throw new Error("read blocked");
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      if (options.writeThrows) throw new Error("quota exceeded");
      data.set(key, String(value));
    },
    removeItem(key) { data.delete(key); }
  };
  const window = { localStorage: storage };
  vm.runInNewContext(source, { window, JSON, Date, Number, String, Object, Array });
  return { engine: window.PacificEducationCurriculumCoverageEngine, data };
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
