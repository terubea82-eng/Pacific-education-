const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const source = fs.readFileSync("src/js/pacificEducationSequentialRoleWorkspaces.js", "utf8");

test("sequential learner gate reads daily progress through the protected object store", () => {
  assert.match(source, /store\.readObject\("pacificEducationStudentDailyActivityProgressV1"\)/);
  assert.match(source, /Saved daily progress is unavailable or corrupt/);
  assert.doesNotMatch(source, /JSON\.parse\(window\.localStorage\.getItem\("pacificEducationStudentDailyActivityProgressV1"/);
});

test("sequential daily starter serializes updates and only confirms completion after save", () => {
  assert.match(source, /store\.readObject\(key\)/);
  assert.match(source, /store\.updateObject\(key,function\(saved\)/);
  assert.match(source, /Could not safely save progress on this device/);
  assert.ok(source.indexOf("store.updateObject(key,function(saved)") < source.indexOf('status.textContent="✓ Saved:'));
  assert.doesNotMatch(source, /localStorage\.setItem\(key,JSON\.stringify\(saved\)\)/);
  assert.doesNotMatch(source, /function readProgress\(\)\{try\{return JSON\.parse\(localStorage\.getItem\(key\)/);
});
