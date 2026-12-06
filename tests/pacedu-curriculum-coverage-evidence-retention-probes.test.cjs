"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../src/js/pacificEducationCurriculumCoverageEngine.js"),
  "utf8"
);
const KEY = "pacificEducationCurriculumCoverage";

function stage(index) {
  return {
    indicatorId: "indicator-" + index,
    classId: "synthetic-class-1",
    studentId: "synthetic-learner-1",
    evidenceType: "indicator-stage",
    stageType: "teach",
    status: "taught",
    productionEligible: false
  };
}

function makeHarness(initialValue, options = {}) {
  const values = new Map();
  if (initialValue !== undefined) values.set(KEY, initialValue);
  const writes = [];
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (options.failWrites) throw new Error("synthetic quota exceeded");
      writes.push([key, String(value)]);
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  const window = {
    localStorage,
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "synthetic-class-1"; }
    }
  };
  vm.runInNewContext(source, {
    window,
    localStorage,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number
  }, { filename: "pacificEducationCurriculumCoverageEngine.js" });
  return {
    api: window.PacificEducationCurriculumCoverageEngine,
    writes,
    raw() { return values.get(KEY); }
  };
}

test("curriculum coverage stage history preserves records beyond 5000", () => {
  const existing = Array.from({ length: 5000 }, (_, i) => stage(i));
  const h = makeHarness(JSON.stringify(existing));
  const result = h.api.record(Object.assign(stage(5000), { indicatorId: "indicator-new" }));
  assert.equal(result.success, true);
  const saved = JSON.parse(h.raw());
  assert.equal(saved.length, 5001);
  assert.equal(saved[0].indicatorId, "indicator-0");
  assert.equal(saved[4999].indicatorId, "indicator-4999");
  assert.equal(saved[5000].indicatorId, "indicator-new");
});

test("malformed curriculum coverage bytes are not replaced by a new record", () => {
  const malformed = '[{"indicatorId":';
  const h = makeHarness(malformed);
  h.api.record(stage("new"));
  assert.equal(h.raw(), malformed);
  assert.equal(h.writes.length, 0);
});

test("curriculum coverage writer must not report success when storage write fails", () => {
  const original = JSON.stringify([stage("preserve-me")]);
  const h = makeHarness(original, { failWrites: true });
  const result = h.api.record(stage("new"));
  assert.equal(result.success, false);
  assert.equal(h.raw(), original);
  assert.equal(h.writes.length, 0);
});
