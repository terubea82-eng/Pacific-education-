"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../js/pacificEducationCore.js"),
  "utf8"
);
const KEY = "pacificEducationCoreState";

function makeHarness(initialValue, options = {}) {
  const values = new Map();
  if (initialValue !== undefined) values.set(KEY, initialValue);
  const writes = [];
  const localStorage = {
    getItem(name) { return values.has(name) ? values.get(name) : null; },
    setItem(name, value) {
      if (options.failWrites) throw new Error("synthetic quota exceeded");
      writes.push([name, String(value)]);
      values.set(name, String(value));
    }
  };
  function CustomEvent(name, init) { this.type = name; this.detail = init && init.detail; }
  const window = {
    localStorage,
    PacificEducationTeacherClassRosterContext: { getClassId() { return "synthetic-class-1"; } },
    CustomEvent,
    dispatchEvent() {}
  };
  vm.runInNewContext(source, {
    window,
    localStorage,
    CustomEvent,
    Date,
    Math,
    Object,
    Array,
    JSON,
    String,
    Number,
    Boolean,
    console
  }, { filename: "pacificEducationCore.js" });
  return {
    api: window.PacificEducationCore,
    writes,
    raw() { return values.get(KEY); }
  };
}

function validState(history) {
  return {
    version: "1.3.1",
    identity: { userId: "synthetic-teacher", role: "teacher", authorized: true },
    student: { studentId: "synthetic-student-1" },
    lesson: { day: 1, subject: "Synthetic subject", concept: "Synthetic concept" },
    learningHistory: history,
    activities: [],
    assessments: [],
    marks: [],
    interventions: [],
    audit: [],
    events: []
  };
}

test("Core learning-history writer preserves existing history without a last-N cap", () => {
  const existing = Array.from({ length: 501 }, (_, i) => ({ historyId: "old-" + i, status: "recorded" }));
  const h = makeHarness(JSON.stringify(validState(existing)));
  const result = h.api.recordLearningHistory({
    classId: "synthetic-class-1",
    studentId: "synthetic-student-1",
    day: 2,
    subject: "Synthetic subject",
    evidence: "synthetic evidence"
  });
  assert.ok(result && result.historyId);
  const saved = JSON.parse(h.raw());
  assert.equal(saved.learningHistory.length, 502);
  assert.equal(saved.learningHistory[0].historyId, "old-0");
  assert.equal(saved.learningHistory[500].historyId, "old-500");
});

test("malformed Core state is not overwritten by an attempted evidence operation", () => {
  const malformed = '{"learningHistory":';
  const h = makeHarness(malformed);
  h.api.recordLearningHistory({
    classId: "synthetic-class-1",
    studentId: "synthetic-student-1",
    day: 1,
    evidence: "synthetic evidence"
  });
  assert.equal(h.raw(), malformed);
  assert.equal(h.writes.length, 0);
});

test("Core evidence writer reports quota failure instead of claiming an unsaved success", () => {
  const original = JSON.stringify(validState([{ historyId: "preserve-me" }]));
  const h = makeHarness(original, { failWrites: true });
  const result = h.api.recordLearningHistory({
    classId: "synthetic-class-1",
    studentId: "synthetic-student-1",
    day: 2,
    evidence: "synthetic evidence"
  });
  assert.equal(result, false);
  assert.equal(h.raw(), original);
  assert.equal(h.writes.length, 0);
});
