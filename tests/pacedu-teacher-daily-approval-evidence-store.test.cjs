const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "../src/js/pacificEducationTeacherDailyActivityCoordinator.js"), "utf8");
const approvalSection = source.slice(source.indexOf("var APPROVAL_KEY="));

test("teacher approval reads fail closed through the protected evidence store", () => {
  assert.match(approvalSection, /evidenceStore\.readObject\(APPROVAL_KEY\)/);
  assert.match(approvalSection, /if\(!approvals\)return false/);
  assert.doesNotMatch(approvalSection, /localStorage\.getItem\(APPROVAL_KEY/);
});

test("teacher approval and revocation await protected serialized writes", () => {
  assert.match(approvalSection, /evidenceStore\.updateObject\(APPROVAL_KEY/);
  assert.match(approvalSection, /Approval was not safely saved\. Students remain locked/);
  assert.match(approvalSection, /Revocation was not safely saved/);
  assert.doesNotMatch(approvalSection, /write\(APPROVAL_KEY/);
});
