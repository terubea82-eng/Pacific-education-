const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const source = fs.readFileSync("src/js/pacificEducationStudentProgressDashboardUI.js", "utf8");

test("student dashboard reads approved home evidence through the protected evidence store", () => {
  assert.match(source, /store\.read\("pacificEducationApprovedHomeAssessments"\)/);
  assert.match(source, /EVIDENCE_STORE_UNAVAILABLE/);
  assert.doesNotMatch(source, /JSON\.parse\(localStorage\.getItem\("pacificEducationApprovedHomeAssessments"/);
});

test("student dashboard fails closed when approved home evidence cannot be read", () => {
  assert.match(source, /Teacher-approved home evidence is unavailable or corrupt/);
  assert.match(source, /Approved home evidence unavailable/);
  assert.ok(source.indexOf("approvedHomeRecords = getApprovedHomeAssessments") < source.indexOf("var adaptiveCapability"));
});
