"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../src/js/pacificEducationAdaptiveActivityEngine.js"),
  "utf8"
);

function makeHarness(initialValue, options = {}) {
  const values = new Map();
  if (initialValue !== undefined) values.set("pacificEducationAdaptiveActivities", initialValue);
  const writes = [];
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (options.failWrites) throw new Error("synthetic quota exceeded");
      writes.push([key, value]);
      values.set(key, String(value));
    }
  };
  const window = {
    PacificEducationTeacherClassRosterContext: {
      getContext() { return { classId: "synthetic-class-1" }; }
    }
  };
  vm.runInNewContext(source, {
    window,
    localStorage,
    document: { addEventListener() {} },
    Date,
    Math,
    Object,
    Array,
    JSON,
    String,
    Number,
    Error,
    console
  }, { filename: "pacificEducationAdaptiveActivityEngine.js" });
  return {
    api: window.PacificEducationAdaptiveActivityEngine,
    values,
    writes,
    raw() { return values.get("pacificEducationAdaptiveActivities"); }
  };
}

function recommendation(id = "synthetic-recommendation-1") {
  return {
    recommendationId: id,
    studentId: "synthetic-student-1",
    classId: "synthetic-class-1",
    activityTitle: "Synthetic activity",
    pathway: "Core",
    type: "practice"
  };
}

test("adaptive activity writer appends a recommendation without dropping existing student history", () => {
  const existing = {
    "synthetic-student-1": {
      studentId: "synthetic-student-1",
      activities: [{ activityId: "old-activity" }],
      recommendations: [{ recommendationId: "old-recommendation" }],
      audit: [{ auditId: "old-audit" }]
    }
  };
  const h = makeHarness(JSON.stringify(existing));
  h.api.saveRecommendation(recommendation());
  const saved = JSON.parse(h.raw())["synthetic-student-1"];
  assert.equal(saved.activities.length, 1);
  assert.equal(saved.recommendations.length, 2);
  assert.equal(saved.audit.length, 1);
  assert.equal(saved.recommendations[0].recommendationId, "old-recommendation");
  assert.equal(saved.recommendations[1].recommendationId, "synthetic-recommendation-1");
});

test("malformed adaptive activity storage is not overwritten by a later save", () => {
  const malformed = '{"synthetic-student-1":';
  const h = makeHarness(malformed);
  assert.throws(() => h.api.saveRecommendation(recommendation()), /Unable to save|/);
  assert.equal(h.raw(), malformed);
  assert.equal(h.writes.length, 0);
});

test("adaptive activity quota failure leaves the original stored evidence unchanged", () => {
  const original = JSON.stringify({
    "synthetic-student-1": {
      studentId: "synthetic-student-1",
      activities: [{ activityId: "preserve-me" }],
      recommendations: [],
      audit: []
    }
  });
  const h = makeHarness(original, { failWrites: true });
  assert.throws(() => h.api.saveRecommendation(recommendation()), /Unable to save adaptive activity recommendation/);
  assert.equal(h.raw(), original);
  assert.equal(h.writes.length, 0);
});
