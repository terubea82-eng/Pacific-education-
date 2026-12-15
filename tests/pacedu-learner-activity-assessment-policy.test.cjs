const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationLearnerActivityRuntime.js", "utf8");

function loadRuntime() {
  const window = {};
  const localStorage = { getItem() { return null; }, setItem() {} };
  vm.runInNewContext(source, {
    window,
    document: {},
    localStorage,
    Date,
    Math,
    JSON,
    String,
    Number,
    Array,
    Object
  });
  return window.PacificEducationActivity;
}

test("only keyed multiple-choice and true/false answers can be auto-scored", () => {
  const activity = loadRuntime();
  const ctx = { answerKey: "B" };
  assert.deepEqual(
    JSON.parse(JSON.stringify(activity.assessmentPolicy("multiple_choice", "b", ctx, false))),
    { status: "auto-scored", evidenceType: "daily-assessment", score: 100, assessed: true }
  );
  assert.equal(activity.assessmentPolicy("multiple_choice", "A", ctx, false).score, 0);
  assert.equal(activity.assessmentPolicy("true_false", "True", { answerKey: "true" }, false).score, 100);
});

test("matching and free-response answers remain pending teacher review even when a key exists", () => {
  const activity = loadRuntime();
  for (const type of ["matching", "short_answer", "long_answer"]) {
    const result = activity.assessmentPolicy(type, "learner response", { answerKey: "learner response" }, false);
    assert.equal(result.status, "pending-teacher-review", type);
    assert.equal(result.evidenceType, "daily-practice", type);
    assert.equal(result.score, null, type);
    assert.equal(result.assessed, false, type);
  }
});

test("verified voice responses always remain pending teacher review", () => {
  const activity = loadRuntime();
  const result = activity.assessmentPolicy("multiple_choice", "B", { answerKey: "B" }, true);
  assert.equal(result.status, "pending-teacher-review");
  assert.equal(result.score, null);
  assert.equal(result.assessed, false);
});


test("formal assessment audio evidence is read-back verified before external sync or success", () => {
  const assessmentSource = fs.readFileSync("src/js/assessments.js", "utf8");
  const saveStart = assessmentSource.indexOf("function saveFormalAssessmentEvidence");
  const saveEnd = assessmentSource.indexOf("function startAssessment", saveStart);
  const writer = assessmentSource.slice(saveStart, saveEnd);
  const writeAt = writer.indexOf('localStorage.setItem("pacificEducationHomeSubmissions",serialized)');
  const readBackAt = writer.indexOf('localStorage.getItem("pacificEducationHomeSubmissions")', writeAt);
  const recordVerifyAt = writer.indexOf('row.submissionId===item.submissionId', readBackAt);
  const syncAt = writer.indexOf("firebaseService.submitHomeSubmission", recordVerifyAt);
  const successAt = writer.indexOf("return {success:true,item:item}", recordVerifyAt);
  assert.ok(writeAt >= 0);
  assert.ok(readBackAt > writeAt);
  assert.ok(recordVerifyAt > readBackAt);
  assert.ok(syncAt > recordVerifyAt);
  assert.ok(successAt > recordVerifyAt);
  assert.match(writer, /HOME_SUBMISSIONS_RECORD_UNVERIFIED/);
});


test("formal assessment completion preserves malformed history and verifies result before progress", () => {
  const assessmentSource = fs.readFileSync("src/js/assessments.js", "utf8");
  const finishStart = assessmentSource.indexOf("function finishAssessment");
  const finishEnd = assessmentSource.indexOf("function startAlphabetAssessment", finishStart);
  const finish = assessmentSource.slice(finishStart, finishEnd);
  const parseAt = finish.indexOf("JSON.parse(resultsRaw)");
  const shapeGuardAt = finish.indexOf("if(!Array.isArray(results))", parseAt);
  const writeAt = finish.indexOf('localStorage.setItem("pacificEducationAssessments",serializedResults)');
  const verifyAt = finish.indexOf('localStorage.getItem("pacificEducationAssessments")!==serializedResults', writeAt);
  const progressAt = finish.indexOf("recordFormalAssessmentProgress(type, percentage)");
  assert.ok(parseAt >= 0);
  assert.ok(shapeGuardAt > parseAt);
  assert.ok(writeAt > shapeGuardAt);
  assert.ok(verifyAt > writeAt);
  assert.ok(progressAt > verifyAt);
  assert.match(finish, /stored assessment history is unreadable/);
});
