const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const source = fs.readFileSync("src/js/pacificEducationBlindAttemptProtocol.js", "utf8");

test("blind voice audit appends exact transcript and audio through the protected evidence store", () => {
  assert.match(source, /window\.PacEduEvidenceStore/);
  assert.match(source, /store\.append\(AUDIT_KEY,item\)/);
  assert.match(source, /exactSpokenText:String\(transcript\|\|""\)/);
  assert.match(source, /audioDataUrl:String\(audioDataUrl\|\|""\)/);
  assert.doesNotMatch(source, /slice\(-500\)/);
  assert.doesNotMatch(source, /function readAudit\(/);
});

test("voice answer is not submitted until the exact attempt record is safely saved", () => {
  const start = source.indexOf("function submitConfirmed()");
  const end = source.indexOf("\n  function changeAnswer()", start);
  assert.ok(start >= 0 && end > start);
  const submit = source.slice(start, end);
  assert.ok(submit.indexOf("saveAudit(transcript,true,audio).then") < submit.indexOf("window.PacificEducationActivity.answer"));
  assert.match(submit, /could not safely preserve your exact spoken answer/i);
  assert.match(submit, /remains in the protected blind-attempt record/i);
});
