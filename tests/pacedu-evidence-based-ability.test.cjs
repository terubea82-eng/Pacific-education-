const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationEvidenceBasedAbility.js", "utf8");

function harness(options = {}) {
  const values = new Map();
  const events = [];
  let failWrite = false;
  let corruptReadBack = false;
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (failWrite) throw new Error("quota");
      values.set(key, String(value));
      if (corruptReadBack) values.set(key, "[]");
    },
    removeItem(key) { values.delete(key); }
  };
  const document = {
    addEventListener() {},
    dispatchEvent(event) { events.push(event.type); },
    getElementById() { return null; },
    querySelector() { return null; }
  };
  function CustomEvent(type, options) { this.type = type; this.detail = options && options.detail; }
  const window = {
    localStorage: storage,
    sessionStorage: storage,
    addEventListener() {},
    PacificEducationTeacherClassRosterContext: null
  };
  vm.runInNewContext(source, { window, document, localStorage: storage, sessionStorage: storage, CustomEvent });
  return {
    api: window.PacificEducationEvidenceBasedAbility, storage, events,
    setFailWrite(value) { failWrite = value; },
    setCorruptReadBack(value) { corruptReadBack = value; }
  };
}

function activity(studentId, day, reviewStatus, term = "Term 1", subject = "English") {
  return {
    studentId, classId: "CLASS-REF-1", day, term, subject,
    reviewStatus, type: "daily-activity", responseId: "response-" + day
  };
}

test("recommendation waits for five teacher-marked daily activities and a teacher-marked term examination", () => {
  const { api, storage } = harness();
  storage.setItem("pacificEducationActivityResponses", JSON.stringify([
    activity("STU-001", 1, "teacher-approved"),
    activity("STU-001", 2, "teacher-approved"),
    activity("STU-001", 3, "teacher-approved"),
    activity("STU-001", 4, "teacher-approved")
  ]));
  assert.equal(api.evaluate({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English" }).status, "awaiting-evidence");
  storage.setItem("pacificEducationActivityResponses", JSON.stringify([
    activity("STU-001", 1, "teacher-approved"),
    activity("STU-001", 2, "teacher-approved"),
    activity("STU-001", 3, "teacher-approved"),
    activity("STU-001", 4, "teacher-approved"),
    activity("STU-001", 5, "teacher-approved")
  ]));
  assert.equal(api.evaluate({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English" }).status, "awaiting-evidence");
  const saved = api.recordTermMark({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English", mark: 45, maximum: 50 });
  assert.equal(saved.success, true);
  const result = api.evaluate({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English" });
  assert.equal(result.status, "recommendation-ready");
  assert.equal(result.recommendation, "advanced");
  assert.match(result.bandRule, /at least 80%/);
  assert.equal(result.reviewStatus, "pending-teacher-review");
});

test("unmarked, another student's, or another term's work cannot count as evidence", () => {
  const { api, storage } = harness();
  storage.setItem("pacificEducationActivityResponses", JSON.stringify([
    activity("STU-001", 1, "pending-teacher-review"),
    activity("STU-002", 2, "teacher-approved"),
    activity("STU-001", 3, "teacher-approved", "Term 2"),
    activity("STU-001", 4, "teacher-approved", "Term 1", "Mathematics")
  ]));
  const result = api.evaluate({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English" });
  assert.equal(result.status, "awaiting-evidence");
  assert.equal(result.markedActivities, 0);
});

test("teacher adjustments require a reason and are recorded against the same learner/class/term/subject", () => {
  const { api, storage } = harness();
  storage.setItem("pacificEducationActivityResponses", JSON.stringify([
    activity("STU-001", 1, "teacher-approved"),
    activity("STU-001", 2, "teacher-approved"),
    activity("STU-001", 3, "teacher-approved"),
    activity("STU-001", 4, "teacher-approved"),
    activity("STU-001", 5, "teacher-approved")
  ]));
  api.recordTermMark({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English", mark: 35, maximum: 50 });
  const input = { studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English", finalLevel: "developing" };
  assert.equal(api.reviewRecommendation(input).success, false);
  const reviewed = api.reviewRecommendation({ ...input, reason: "Teacher observed successful independent work after reassessment." });
  assert.equal(reviewed.success, true);
  assert.equal(reviewed.review.status, "adjusted");
  assert.equal(reviewed.review.finalLevel, "developing");
});

test("repeat attempts on the same daily activity count only once", () => {
  const { api, storage } = harness();
  storage.setItem("pacificEducationActivityResponses", JSON.stringify([
    activity("STU-001", 1, "teacher-approved"),
    activity("STU-001", 1, "teacher-needs-practice"),
    activity("STU-001", 2, "teacher-approved"),
    activity("STU-001", 3, "teacher-approved"),
    activity("STU-001", 4, "teacher-approved")
  ]));
  api.recordTermMark({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English", mark: 45, maximum: 50 });
  const result = api.evaluate({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English" });
  assert.equal(result.markedActivities, 4);
  assert.equal(result.status, "awaiting-evidence");
});

test("student capability context does not require a display name", () => {
  const selector = fs.readFileSync("src/js/pacificEducationCapabilitySelector.js", "utf8");
  assert.match(selector, /context && context\.role === "student" \? context : null/);
  assert.match(selector, /learner\.displayName \|\| "this learner"/);
});


test("teacher-facing ability selector shows four bands and keeps support strategies out of the band list", () => {
  const selectorSource = fs.readFileSync("src/js/pacificEducationCapabilitySelector.js", "utf8");
  const selectorWindow = {
    localStorage: { getItem() { return null; }, setItem() {} }
  };
  const selectorDocument = { readyState: "loading", addEventListener() {} };
  vm.runInNewContext(selectorSource, {
    window: selectorWindow, document: selectorDocument, Object, String, encodeURIComponent
  });
  const selector = selectorWindow.PacificEducationCapabilitySelector;
  assert.deepEqual(
    Array.from(selector.abilityBands, item => item.id),
    ["foundation", "developing", "expected", "advanced"]
  );
  assert.equal(selector.capabilities.some(item => item.id === "remedial"), true);
  assert.equal(selector.capabilities.some(item => item.id === "extension"), true);
});


test("evidence engine recommends only four ability bands using transparent percentage thresholds", () => {
  const cases = [
    { mark: 15, expected: "foundation" },
    { mark: 25, expected: "developing" },
    { mark: 35, expected: "expected" },
    { mark: 45, expected: "advanced" }
  ];
  for (const item of cases) {
    const { api, storage } = harness();
    storage.setItem("pacificEducationActivityResponses", JSON.stringify([
      activity("STU-001", 1, "teacher-approved"),
      activity("STU-001", 2, "teacher-approved"),
      activity("STU-001", 3, "teacher-approved"),
      activity("STU-001", 4, "teacher-approved"),
      activity("STU-001", 5, "teacher-approved")
    ]));
    api.recordTermMark({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English", mark: item.mark, maximum: 50 });
    const result = api.evaluate({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English" });
    assert.equal(result.recommendation, item.expected);
    assert.ok(result.bandRule.includes("%"));
    assert.equal(["foundation", "developing", "expected", "advanced"].includes(result.recommendation), true);
  }
});


test("teacher ability selector prefers the selected learner's marked-evidence recommendation", () => {
  const selectorSource = fs.readFileSync("src/js/pacificEducationCapabilitySelector.js", "utf8");
  const values = new Map();
  let evaluations = 0;
  const selectorWindow = {
    localStorage: { getItem(key) { return values.has(key) ? values.get(key) : null; }, setItem(key, value) { values.set(key, String(value)); } },
    sessionStorage: { getItem() { return null; } },
    PacificEducationStudentCoverageContext: { getStudentId() { return "STU-001"; } },
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "CLASS-REF-1"; },
      getStudents() { return ["STU-001"]; }
    },
    PacificEducationEvidenceBasedAbility: {
      evaluate(input) {
        evaluations += 1;
        assert.equal(input.studentId, "STU-001");
        assert.equal(input.classId, "CLASS-REF-1");
        return { status: "recommendation-ready", recommendation: "advanced", bandRule: "Advanced requires both evidence measures." };
      }
    }
  };
  const selectorDocument = { readyState: "loading", addEventListener() {} };
  vm.runInNewContext(selectorSource, {
    window: selectorWindow, document: selectorDocument, Object, String, encodeURIComponent
  });
  assert.equal(selectorWindow.PacificEducationCapabilitySelector.getCapability(), "advanced");
  assert.equal(evaluations, 1);
});


test("evidence-based exam and teacher-review writes require exact localStorage read-back", () => {
  const source = fs.readFileSync("src/js/pacificEducationEvidenceBasedAbility.js", "utf8");
  const writeStart = source.indexOf("function write(key, value)");
  const writeEnd = source.indexOf("function text(v)", writeStart);
  const writer = source.slice(writeStart, writeEnd);
  assert.match(writer, /if\(!Array\.isArray\(value\)\) return false/);
  assert.ok(writer.indexOf("setItem(key,serialized)") >= 0);
  assert.ok(writer.indexOf("getItem(key)===serialized") > writer.indexOf("setItem(key,serialized)"));
  const examWrite = source.indexOf("if(!write(EXAM_KEY,items))");
  const examEvent = source.indexOf("pacificEducationTermExaminationMarked", examWrite);
  assert.ok(examWrite >= 0);
  assert.ok(examEvent > examWrite);
  const reviewWrite = source.indexOf("if(!write(REVIEW_KEY,items))");
  const reviewEvent = source.indexOf("pacificEducationEvidenceBasedAbilityUpdated", reviewWrite);
  assert.ok(reviewWrite >= 0);
  assert.ok(reviewEvent > reviewWrite);
});


test("failed or mismatched exam evidence writes do not dispatch success events", () => {
  for (const options of [{ failWrite: true }, { corruptReadBack: true }]) {
    const { api, storage, events, setFailWrite, setCorruptReadBack } = harness();
    const original = JSON.stringify([{ id: "legacy-exam", studentId: "OLD", classId: "OLD-CLASS", mark: 10, maximum: 20 }]);
    storage.setItem("pacificEducationTermExaminationMarksV1", original);
    setFailWrite(!!options.failWrite);
    setCorruptReadBack(!!options.corruptReadBack);
    const result = api.recordTermMark({
      studentId: "STU-001", classId: "CLASS-REF-1",
      term: "Term 1", subject: "English", mark: 40, maximum: 50
    });
    assert.equal(result.success, false);
    assert.equal(events.includes("pacificEducationTermExaminationMarked"), false);
    assert.equal(events.includes("pacificEducationEvidenceBasedAbilityUpdated"), false);
    if (options.failWrite) assert.equal(storage.getItem("pacificEducationTermExaminationMarksV1"), original);
  }
});

test("failed or mismatched teacher-review writes do not dispatch success events", () => {
  for (const options of [{ failWrite: true }, { corruptReadBack: true }]) {
    const { api, storage, events, setFailWrite, setCorruptReadBack } = harness();
    storage.setItem("pacificEducationActivityResponses", JSON.stringify([
      activity("STU-001", 1, "teacher-approved"),
      activity("STU-001", 2, "teacher-approved"),
      activity("STU-001", 3, "teacher-approved"),
      activity("STU-001", 4, "teacher-approved"),
      activity("STU-001", 5, "teacher-approved")
    ]));
    storage.setItem("pacificEducationTermExaminationMarksV1", JSON.stringify([{
      id: "exam-1", studentId: "STU-001", classId: "CLASS-REF-1",
      term: "Term 1", subject: "English", mark: 45, maximum: 50, teacherMarked: true
    }]));
    const original = storage.getItem("pacificEducationAbilityReviewRecordsV1");
    setFailWrite(!!options.failWrite);
    setCorruptReadBack(!!options.corruptReadBack);
    const result = api.reviewRecommendation({
      studentId: "STU-001", classId: "CLASS-REF-1",
      term: "Term 1", subject: "English"
    });
    assert.equal(result.success, false);
    assert.equal(events.includes("pacificEducationEvidenceBasedAbilityUpdated"), false);
    if (options.failWrite) assert.equal(storage.getItem("pacificEducationAbilityReviewRecordsV1"), original);
  }
});
