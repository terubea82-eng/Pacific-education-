const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationEvidenceBasedAbility.js", "utf8");

function harness() {
  const values = new Map();
  const storage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const document = {
    addEventListener() {},
    dispatchEvent() {},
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
  return { api: window.PacificEducationEvidenceBasedAbility, storage };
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
test("term mark history is never truncated and preserves all existing records", () => {
  const { api, storage } = harness();
  const prior = Array.from({ length: 2005 }, (_, i) => ({ id: "old-" + i }));
  storage.setItem("pacificEducationTermExaminationMarksV1", JSON.stringify(prior));
  const saved = api.recordTermMark({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English", mark: 30, maximum: 50 });
  assert.equal(saved.success, true);
  const after = JSON.parse(storage.getItem("pacificEducationTermExaminationMarksV1"));
  assert.equal(after.length, 2006);
  assert.equal(after[0].id, "old-0");
});

test("malformed term-mark history is preserved and blocks new writes", () => {
  const { api, storage } = harness();
  const corrupt = "{malformed-term-history";
  storage.setItem("pacificEducationTermExaminationMarksV1", corrupt);
  const result = api.recordTermMark({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English", mark: 30, maximum: 50 });
  assert.equal(result.success, false);
  assert.equal(storage.getItem("pacificEducationTermExaminationMarksV1"), corrupt);
});

test("malformed teacher-review history makes evaluation fail closed without replacing it", () => {
  const { api, storage } = harness();
  const corrupt = "{malformed-review-history";
  storage.setItem("pacificEducationActivityResponses", JSON.stringify([
    activity("STU-001", 1, "teacher-approved"),
    activity("STU-001", 2, "teacher-approved"),
    activity("STU-001", 3, "teacher-approved"),
    activity("STU-001", 4, "teacher-approved"),
    activity("STU-001", 5, "teacher-approved")
  ]));
  storage.setItem("pacificEducationTermExaminationMarksV1", JSON.stringify([{studentId:"STU-001",classId:"CLASS-REF-1",term:"Term 1",subject:"English",mark:45,maximum:50}]));
  storage.setItem("pacificEducationAbilityReviewRecordsV1", corrupt);
  const result = api.evaluate({ studentId: "STU-001", classId: "CLASS-REF-1", term: "Term 1", subject: "English" });
  assert.equal(result.status, "evidence-storage-unavailable");
  assert.equal(storage.getItem("pacificEducationAbilityReviewRecordsV1"), corrupt);
});
