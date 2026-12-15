const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

function source(path) {
  return fs.readFileSync(path, "utf8");
}

test("coverage dashboard stops before rendering fabricated zero totals on unreadable evidence", () => {
  const code = source("src/js/pacificEducationCurriculumCoverageDashboardUI.js");
  const guard = code.indexOf("!summary || summary.storageUnreadable || !Array.isArray(remaining)");
  const render = code.indexOf("summary.totalIndicators");
  assert.ok(guard >= 0);
  assert.ok(render > guard);
  assert.match(code.slice(guard, render), /Manual technical review is required/);
});

test("student progress dashboard stops before dereferencing unreadable coverage arrays", () => {
  const code = source("src/js/pacificEducationStudentProgressDashboardUI.js");
  const guard = code.indexOf("!summary || summary.storageUnreadable || !Array.isArray(records) || !Array.isArray(remaining)");
  const dereference = code.indexOf("var stageRecords = e.list(filters).filter");
  assert.ok(guard >= 0);
  assert.ok(dereference > guard);
  assert.match(code.slice(guard, dereference), /Manual technical review is required/);
});

test("teacher class dashboard blocks totals and stage details when any learner evidence is unreadable", () => {
  const code = source("src/js/pacificEducationTeacherClassDashboardUI.js");
  const guard = code.indexOf("rows.some(function(row) { return row.storageUnreadable; })");
  const totals = code.indexOf("row.summary.totalIndicators");
  const detailGuard = code.indexOf("if (!Array.isArray(storedDetailRecords))");
  assert.ok(guard >= 0);
  assert.ok(totals > guard);
  assert.ok(detailGuard > 0);
  assert.match(code.slice(guard, totals), /Manual technical review is required/);
});

test("lesson renderer does not treat unreadable stage history as an empty stage history", () => {
  const code = source("src/js/pacificEducationCurriculumLessonRenderer.js");
  const guard = code.indexOf("evidenceReadable=Array.isArray(existingRecords)");
  const prior = code.indexOf("var priorComplete=evidenceReadable&&");
  const warning = code.indexOf("Stored learning evidence is unreadable");
  assert.ok(guard >= 0);
  assert.ok(prior > guard);
  assert.ok(warning > prior);
});
