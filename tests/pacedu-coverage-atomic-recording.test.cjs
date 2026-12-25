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
