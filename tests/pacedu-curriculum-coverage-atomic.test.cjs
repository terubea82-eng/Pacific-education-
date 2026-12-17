const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../src/js/pacificEducationCurriculumCoverageEngine.js"), "utf8");

function harness(options = {}) {
  const values = new Map();
  let queue = Promise.resolve();
  let failWrites = false;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (failWrites && key === "pacificEducationCurriculumCoverage") {
        const error = new Error("quota exceeded"); error.name = "QuotaExceededError"; throw error;
      }
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  const window = {
    localStorage,
    PacEduEvidenceStore: {
      read(key) { const raw = localStorage.getItem(key); return raw === null ? [] : JSON.parse(raw); },
      update(key, mutator) {
        const next = queue.then(() => {
          const raw = localStorage.getItem(key);
          const current = raw === null ? [] : JSON.parse(raw);
          const result = mutator(current.slice());
          if (!Array.isArray(result)) throw new Error("expected array");
          const serialized = JSON.stringify(result);
          localStorage.setItem(key, serialized);
          assert.equal(localStorage.getItem(key), serialized);
          return result.length;
        });
        queue = next.catch(() => {});
        return next;
      }
    }
  };
  vm.runInNewContext(source, { window, Promise, Date, JSON, Number, Array, Object, String });
  return { engine: window.PacificEducationCurriculumCoverageEngine, values, setFailWrites(value) { failWrites = value; } };
}

test("concurrent recordMany operations retain every coverage record", async () => {
  const h = harness();
  const make = (indicatorId) => ({ indicatorId, classId: "class-1", studentId: "student-1", status: "practised", evidenceType: "daily-practice" });
  const results = await Promise.all([h.engine.recordMany([make("math-1")]), h.engine.recordMany([make("math-2")])]);
  assert.equal(results.every((result) => result.success), true);
  assert.deepEqual(Array.from(h.engine.list({ classId: "class-1" }).map((record) => record.indicatorId)).sort(), ["math-1", "math-2"]);
});

test("invalid batch is rejected before any evidence is written", async () => {
  const h = harness();
  const result = await h.engine.recordMany([
    { indicatorId: "valid", classId: "class-1", status: "practised" },
    { indicatorId: "invalid-stage", classId: "class-1", evidenceType: "indicator-stage", stageType: "unknown" }
  ]);
  assert.equal(result.success, false);
  assert.equal(h.values.has("pacificEducationCurriculumCoverage"), false);
});

test("quota failure rejects persistence and does not report success", async () => {
  const h = harness();
  h.setFailWrites(true);
  await assert.rejects(h.engine.recordMany([
    { indicatorId: "math-1", classId: "class-1", status: "practised" }
  ]), /quota exceeded/);
  assert.equal(h.values.has("pacificEducationCurriculumCoverage"), false);
});
