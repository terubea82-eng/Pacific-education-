const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/paceduFijiNineSubjectMapping.js", "utf8");
const teacherWorkspace = fs.readFileSync("src/js/pacificEducationTeacherDailyOnlyWorkspace.js", "utf8");
const worksheetSource = fs.readFileSync("src/js/paceduDailyWorksheetContent.js", "utf8");
const window = {};
vm.runInNewContext(source, { window, Object, String, Array });
const api = window.PacEduFijiSubjectMapping;

assert.ok(api, "15-subject mapping API is exported");
assert.equal(typeof api.resolveDailyWorksheetRoute, "function", "exact daily route resolver is exported for learner and teacher callers");
assert.equal(window.PacEduFijiNineSubjectMapping, api, "legacy mapping API remains compatible");
assert.equal(api.activeSelectorChanged, false, "the mapping does not replace the active navigation selector");
assert.deepEqual(Array.from(api.subjectBoxes, item => item.label), [
  "English", "Mathematics", "Phonics", "Science", "Social Science",
  "Health", "Agriculture", "Arts", "Technology", "Home Economics",
  "Computer Studies", "Vosa Vakaviti (iTaukei)", "Fiji Hindi", "Urdu", "Rotuman"
]);
assert.deepEqual(Array.from(api.levels), [
  "ECE", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5",
  "Class 6", "Class 7", "Class 8", "Form 3", "Form 4", "Form 5", "Form 6", "Form 7"
]);
assert.equal(api.levels.includes("Form 1"), false);
assert.equal(api.levels.includes("Form 2"), false);

for (const level of api.levels) {
  for (const subject of api.subjectBoxes) {
    const result = api.resolve(subject.id, level);
    assert.equal(result.levelSupport.status, "LEVEL_ENGINE_AVAILABLE");
    assert.equal(result.curriculumVerification, "NOT_YET_MAPPED");
    assert.ok(result.status, "every subject/level pair has an explicit status");
  }
}
assert.deepEqual(Array.from(api.resolve("Social Science", "Class 4").worksheetSourceSubjects), ["Social Studies"]);
assert.deepEqual(Array.from(api.resolve("Health", "Class 4").worksheetSourceSubjects), ["Healthy Living", "Physical Education"]);
assert.deepEqual(Array.from(api.resolve("Arts", "Class 4").worksheetSourceSubjects), ["Arts and Crafts", "Music"]);
assert.equal(api.resolve("Phonics", "Class 1").contentStatus, "CONTENT_NOT_AVAILABLE");
assert.equal(api.resolve("Science", "Class 1").label, "Elementary Science");
assert.equal(api.resolve("Science", "Class 6").label, "Elementary Science");
assert.equal(api.resolve("Science", "Class 7").label, "Basic Science");
assert.equal(api.resolve("Science", "Form 4").label, "Basic Science");
assert.equal(api.resolve("Science", "Class 1").contentStatus, "CONTENT_PARTIAL");
assert.equal(api.resolve("Science", "Class 7").contentStatus, "CONTENT_PARTIAL");
for (const level of ["Class 8", "Form 5", "Form 6", "Form 7"]) {
  const blocked = api.resolve("Science", level);
  assert.equal(blocked.status, "level-gap", level + " must not receive generic Science content");
  assert.equal(blocked.contentStatus, "CONTENT_NOT_AVAILABLE", level + " requires an approved course mapping");
  assert.equal(blocked.worksheetSourceSubjects.length, 0, level + " must not substitute a generic worksheet");
  assert.equal(blocked.weeklyActivitySourceSubjects.length, 0, level + " must not substitute generic weekly activities");
}
for (const subject of ["Agriculture", "Home Economics", "Computer Studies"]) {
  assert.equal(api.resolve(subject, "Class 3").contentStatus, "CONTENT_NOT_AVAILABLE");
  assert.deepEqual(Array.from(api.resolve(subject, "Class 3").worksheetSourceSubjects), []);
}
for (const subject of ["Urdu", "Rotuman"]) {
  assert.equal(api.resolve(subject, "Class 3").contentStatus, "CONTENT_NOT_AVAILABLE");
  assert.equal(api.resolve(subject, "Class 3").worksheetSourceSubjects.length, 0);
}
assert.equal(api.resolve("Vosa Vakaviti (iTaukei)", "Class 3").contentStatus, "CONTENT_PARTIAL");
assert.equal(api.resolve("Fiji Hindi", "Class 3").contentStatus, "CONTENT_NOT_AVAILABLE");
assert.equal(api.resolve("English", "Form 1").status, "level-gap");
assert.equal(api.resolve("unknown", "Class 1").status, "SUBJECT_NOT_MAPPED");

console.log("PASS: exact 15 Fiji subject boxes; ECE, Classes 1–8, Forms 3–7; explicit partial/missing content; legacy API alias; no unsupported subject substitution.");
assert.match(teacherWorkspace, /var displaySubject=mapping&&mapping\.label\?mapping\.label:subject/);
assert.match(teacherWorkspace, /selectedButton\)selectedButton\.textContent=displaySubject/);
assert.match(teacherWorkspace, /displaySubject\+" — "\+item\.level\+" Daily Activities"/);
console.log("PASS: teacher subject box uses level-specific Fiji science labels and keeps unsupported generic Science content blocked.");



// Cross-check every visible box/level against the real daily content bank.
// A registry claim is not enough: only exact keys in the generator's packs exist.
const contentWindow = { PacEduFijiSubjectMapping: api };
vm.runInNewContext(worksheetSource, { window: contentWindow, Object, String, Array, Number, Math, RegExp });
const dailyApi = contentWindow.PacEduDailyWorksheetContent;
assert.ok(dailyApi, "daily worksheet API is loaded for the route contract");
const dailyBankKeys = Array.from(dailyApi.subjects);
for (const subject of ["Agriculture", "Home Economics", "Computer Studies"]) {
  assert.equal(api.resolveDailyWorksheetRoute(subject, "Class 3", dailyBankKeys).status, "UNAVAILABLE");
}
for (const level of api.levels) {
  for (const box of api.subjectBoxes) {
    const resolved = api.resolve(box.id, level);
    for (const sourceSubject of resolved.worksheetSourceSubjects) {
      assert.ok(dailyBankKeys.includes(sourceSubject),
        box.id + " / " + level + " points to a missing daily bank: " + sourceSubject);
      const worksheet = dailyApi.getCurriculumWorksheet({
        level, subject: sourceSubject, term: "T1", week: 1, day: 2, ability: "developing"
      });
      assert.notEqual(worksheet.status, "NOT_FOUND",
        box.id + " / " + level + " must resolve its declared exact source bank");
    }
    if (resolved.worksheetSourceSubjects.length === 0) {
      assert.ok(["CONTENT_NOT_AVAILABLE", "level-gap"].includes(resolved.contentStatus) ||
        resolved.status === "level-gap",
        box.id + " / " + level + " must remain visibly unavailable, not imply daily worksheet coverage");
    }
  }
}
for (const boxId of ["Phonics", "Agriculture", "Home Economics", "Computer Studies", "Fiji Hindi", "Urdu", "Rotuman"]) {
  const resolved = api.resolve(boxId, "Class 3");
  assert.equal(resolved.worksheetSourceSubjects.length, 0,
    boxId + " must not claim a daily worksheet bank until an exact bank exists");
}
console.log("PASS: all 15 subject boxes × 14 levels checked against exact daily bank keys; missing banks remain blocked.");


assert.equal(api.resolveDailyWorksheetRoute("Mathematics", "Class 3", dailyBankKeys).status, "READY");
assert.equal(api.resolveDailyWorksheetRoute("Mathematics", "Class 3", dailyBankKeys).source, "Mathematics");
assert.equal(api.resolveDailyWorksheetRoute("Social Science", "Class 3", dailyBankKeys).source, "Social Studies");
assert.equal(api.resolveDailyWorksheetRoute("Vosa Vakaviti (iTaukei)", "Class 3", dailyBankKeys).source, "iTaukei Language");
assert.equal(api.resolveDailyWorksheetRoute("Technology", "Class 3", dailyBankKeys).source, "Digital Literacy");
for (const subject of ["Health", "Arts"]) {
  const route = api.resolveDailyWorksheetRoute(subject, "Class 3", dailyBankKeys);
  assert.equal(route.status, "SOURCE_SELECTION_REQUIRED", subject + " must not silently choose its first strand");
  assert.equal(route.sources.length, 2);
}
for (const subject of ["Phonics", "Agriculture", "Home Economics", "Computer Studies", "Fiji Hindi", "Urdu", "Rotuman"]) {
  assert.equal(api.resolveDailyWorksheetRoute(subject, "Class 3", dailyBankKeys).status, "UNAVAILABLE", subject + " must remain blocked");
}
assert.equal(api.resolveDailyWorksheetRoute("Science", "Class 8", dailyBankKeys).status, "UNAVAILABLE");
const learnerRouteSource = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");
assert.match(learnerRouteSource, /resolveDailyWorksheetRoute\(requestedLessonSubject, lessonLevel/);
assert.match(learnerRouteSource, /lessonRoute\.status === "SOURCE_SELECTION_REQUIRED"/);
assert.match(learnerRouteSource, /will not substitute another subject's worksheet/);
console.log("PASS: learner daily routing uses exact registry sources; multi-strand Health/Arts require explicit selection; unsupported subject/level pairs remain blocked.");

const teacherPlannerSource = fs.readFileSync("src/js/paceduFijiCurriculumWeeklyActivities.js", "utf8");
assert.match(teacherPlannerSource, /resolveDailyWorksheetRoute\(requestedSubject,level\.value/);
assert.match(teacherPlannerSource, /route\.status==="SOURCE_SELECTION_REQUIRED"/);
assert.match(teacherPlannerSource, /No other subject will be substituted/);
assert.match(teacherPlannerSource, /subject:worksheetSubject/);
console.log("PASS: teacher daily preview resolves visible subject boxes to exact source banks and blocks multi-strand or unsupported routes.");

assert.match(learnerRouteSource, /levels\.indexOf\(rawLessonLevel\) >= 0 \? rawLessonLevel : ""/);
assert.doesNotMatch(learnerRouteSource, /var lessonLevel = .*: "Class 1"/);
console.log("PASS: unknown learner class levels are blocked rather than silently defaulted to Class 1.");

assert.match(learnerRouteSource, /Choose .* strand/);
assert.match(learnerRouteSource, /paceduDailyWorksheetStrand:/);
assert.match(learnerRouteSource, /Open selected daily worksheet/);
assert.match(learnerRouteSource, /lessonRoute\.sources\.indexOf\(strandSelect\.value\)/);
assert.match(teacherPlannerSource, /Choose .* strand/);
assert.match(teacherPlannerSource, /selectedStrand= strandSelect\.value|selectedStrand=strandSelect\.value/);
assert.match(teacherPlannerSource, /route\.sources\.indexOf\(selectedStrand\)/);
console.log("PASS: learner and teacher interfaces expose explicit Health/Arts strand selectors and validate the chosen source before opening a worksheet.");
