const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const source = fs.readFileSync("src/js/pacificEducationTeacherDailyActivityCoordinator.js", "utf8");
const persistence = source.slice(source.indexOf("function evidenceStore()"), source.indexOf("function esc("));
const coordinator = source.slice(source.indexOf("function coordinate(item)"), source.indexOf("function render()"));

test("teacher request and coordination persistence use the protected evidence store", () => {
  assert.match(persistence, /evidenceStore\(\)\.update\(key,mutator\)/);
  assert.match(coordinator, /updateEvidenceArray\(COORD_KEY/);
  assert.match(coordinator, /updateEvidenceArray\(REQUEST_KEY/);
  assert.doesNotMatch(source, /JSON\.parse\(localStorage\.getItem\((REQUEST_KEY|COORD_KEY)/);
  assert.doesNotMatch(source, /localStorage\.setItem\((REQUEST_KEY|COORD_KEY)/);
});

test("teacher coordination updates are asynchronous and do not report success before persistence", () => {
  assert.match(coordinator, /return updateEvidenceArray\(COORD_KEY[\s\S]*?\.then\(/);
  assert.match(coordinator, /return coordinate\(item\)\.then\(/);
  assert.match(coordinator, /return updateEvidenceArray\(REQUEST_KEY/);
  assert.match(coordinator, /return \{success:true,item:item\}/);
  assert.match(source, /Saving teacher request and coordination evidence/);
  assert.match(source, /evidence was not confirmed as saved/);
});

test("teacher coordination preserves history without a fixed 200-record truncation", () => {
  assert.match(coordinator, /if\(group\.requests\.indexOf\(item\.id\)<0\)group\.requests\.push\(item\.id\)/);
  assert.match(coordinator, /if\(!requests\.some\(function\(record\)\{return record\.id===item\.id;\}\)\)requests\.push\(item\)/);
  assert.doesNotMatch(coordinator, /requests\.length\s*>\s*200|slice\(-200\)/);
});

test("teacher evidence corruption and unavailable locking fail closed through EvidenceStore", () => {
  assert.match(persistence, /EVIDENCE_STORE_UNAVAILABLE/);
  assert.match(persistence, /evidenceStore\(\)\.update\(key,mutator\)/);
  assert.doesNotMatch(source, /catch\(e\)\{\s*return fallback/);
  assert.doesNotMatch(source, /function write\(key, value\)/);
});
