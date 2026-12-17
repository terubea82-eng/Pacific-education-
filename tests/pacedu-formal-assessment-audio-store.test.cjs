const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const source = fs.readFileSync("src/js/assessments.js", "utf8");

test("formal assessment audio appends through the protected evidence store without truncation", () => {
  const start = source.indexOf("function saveFormalAssessmentEvidence(");
  const end = source.indexOf("\nfunction startAssessment(", start);
  assert.ok(start >= 0 && end > start, "formal audio persistence function exists");
  const writer = source.slice(start, end);
  assert.match(writer, /window\.PacEduEvidenceStore/);
  assert.match(writer, /store\.append\("pacificEducationHomeSubmissions",item\)/);
  assert.doesNotMatch(writer, /JSON\.parse\(localStorage\.getItem/);
  assert.doesNotMatch(writer, /slice\(-100\)/);
  assert.match(writer, /FORMAL_ASSESSMENT_CLASS_REFERENCE_REQUIRED/);
  assert.match(writer, /EVIDENCE_STORE_NOT_INITIALIZED/);
});

test("formal assessment does not advance past a question until audio evidence save succeeds", () => {
  const start = source.indexOf("window.answerAssessment = function(answer)");
  const end = source.indexOf("\n    };", start);
  assert.ok(start >= 0 && end > start, "answer handler exists");
  const handler = source.slice(start, end);
  assert.match(handler, /saveFormalAssessmentEvidence\([\s\S]*?\.then\(function\(\)/);
  assert.match(handler, /questionNumber\+\+/);
  assert.ok(handler.indexOf(".then(function()") < handler.indexOf("questionNumber++"));
  assert.match(handler, /Audio evidence could not be saved safely/);
  assert.match(handler, /\.catch\(function\(\)/);
});
