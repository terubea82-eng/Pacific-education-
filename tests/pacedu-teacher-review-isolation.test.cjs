const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationTeacherReviewQueue.js", "utf8");

function createHarness(initialResponses, rawMode, initialHome, homeRawMode) {
  const responseRaw = rawMode === "raw" ? String(initialResponses) : JSON.stringify(initialResponses);
  const homeRows = initialHome === undefined ? [] : initialHome;
  const homeRaw = homeRawMode === "raw" ? String(homeRows) : JSON.stringify(homeRows);
  const values = new Map([
    ["pacificEducationActivityResponses", responseRaw],
    ["pacificEducationHomeSubmissions", homeRaw],
    ["pacificEducationCapability", "existing-learner-capability"],
    ["pacificEducationAdaptiveLearningStatus", "existing-learner-status"],
    ["pacificEducationAdaptiveNextActivity", "existing-next-activity"],
    ["pacificEducationAdaptiveLastReview", JSON.stringify({ responseId: "existing-review" })]
  ]);
  const events = [];
  let progressCalls = 0;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); }
  };
  const document = {
    addEventListener() {},
    getElementById() { return null; },
    dispatchEvent(event) { events.push(event); }
  };
  class FakeCustomEvent {
    constructor(type, options) { this.type = type; this.detail = options && options.detail; }
  }
  const window = {
    localStorage,
    addEventListener() {},
    PacificEducationDailyProgressRecorder: {
      recordPractised() { progressCalls += 1; }
    }
  };
  vm.runInNewContext(source, {
    window, document, localStorage, CustomEvent: FakeCustomEvent,
    Date, Number, String, JSON, Math, Array, Object
  });
  return {
    api: window.PacificEducationTeacherReview,
    values, events,
    getProgressCalls() { return progressCalls; }
  };
}

test("reviewing a teacher-entered answer records the individual decision without changing shared adaptive state", () => {
  const harness = createHarness([{
    responseId: "teacher-manual-123",
    teacherEnteredAnswer: true,
    learnerNameOrReference: "Learner A",
    classId: "Class 1",
    subject: "English",
    term: "Term 1",
    day: 2,
    questionText: "Say a greeting",
    response: "Good morning",
    reviewStatus: "pending-teacher-review"
  }]);

  harness.api.review(0, "approved");

  const responses = JSON.parse(harness.values.get("pacificEducationActivityResponses"));
  assert.equal(responses[0].reviewStatus, "teacher-approved");
  assert.equal(responses[0].teacherReviewedAt !== undefined, true);
  assert.equal(harness.values.get("pacificEducationCapability"), "existing-learner-capability");
  assert.equal(harness.values.get("pacificEducationAdaptiveLearningStatus"), "existing-learner-status");
  assert.equal(harness.values.get("pacificEducationAdaptiveNextActivity"), "existing-next-activity");
  assert.deepEqual(JSON.parse(harness.values.get("pacificEducationAdaptiveLastReview")), { responseId: "existing-review" });
  assert.equal(harness.getProgressCalls(), 0);

  const manualEvent = harness.events.find((event) => event.type === "pacificEducationTeacherManualAnswerReviewed");
  assert.ok(manualEvent);
  assert.equal(manualEvent.detail.responseId, "teacher-manual-123");
  assert.equal(manualEvent.detail.learnerNameOrReference, "Learner A");
  assert.equal(manualEvent.detail.classId, "Class 1");
  assert.equal(manualEvent.detail.status, "approved");
});

test("reviewing one normal learner response does not assign a shared ability level", () => {
  const harness = createHarness([{
    type: "short_answer",
    studentId: "STU-001",
    classId: "CLASS-REF-1",
    subject: "English",
    term: "Term 1",
    day: 3,
    questionText: "What did you learn?",
    response: "I learned to greet people.",
    reviewStatus: "pending-teacher-review"
  }]);

  harness.api.review(0, "needs-practice");

  assert.equal(harness.values.get("pacificEducationCapability"), "existing-learner-capability");
  assert.equal(harness.values.get("pacificEducationAdaptiveLearningStatus"), "existing-learner-status");
  assert.equal(harness.values.get("pacificEducationAdaptiveNextActivity"), "existing-next-activity");
  assert.deepEqual(JSON.parse(harness.values.get("pacificEducationAdaptiveLastReview")), { responseId: "existing-review" });
  const evidenceEvent = harness.events.find((event) => event.type === "pacificEducationEvidenceBasedAbilityUpdated");
  assert.ok(evidenceEvent);
  assert.equal(evidenceEvent.detail.studentId, "STU-001");
  assert.equal(evidenceEvent.detail.status, "needs-practice");
});


test("manual answer assignment is verified only for an exact selected-class roster match", () => {
  const manualSource = fs.readFileSync("src/js/pacificEducationTeacherQuickManualAnswer.js", "utf8");
  const values = new Map([
    ["pacificEducationSelectedClassId", "class-1"],
    ["pacificEducationPrototypeClassRosters", JSON.stringify({
      "class-1": { classId: "class-1", level: "Year 1", studentRefs: ["learner-007", "Learner B"] }
    })]
  ]);
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const window = { localStorage, dispatchEvent() {} };
  const document = { getElementById() { return null; }, addEventListener() {} };
  class FakeCustomEvent { constructor(type, options) { this.type = type; this.detail = options && options.detail; } }
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationTeacherClassRosterContext.js", "utf8"), {
    window, document, localStorage, CustomEvent: FakeCustomEvent, JSON, String, Array, Object
  });
  vm.runInNewContext(manualSource, {
    window, document, localStorage, CustomEvent: FakeCustomEvent, JSON, String, Array, Object, Number, Math, Date
  });
  const resolver = window.PacificEducationTeacherQuickAnswer.resolveAssignment;
  assert.deepEqual(JSON.parse(JSON.stringify(resolver("class-1", "learner-007"))), {
    assignmentStatus: "verified-roster-match",
    verifiedClassId: "class-1",
    verifiedStudentRef: "learner-007"
  });
  assert.equal(resolver("Class 1", "learner-007").assignmentStatus, "unverified-manual-reference");
  assert.equal(resolver("class-1", "Learner not on roster").assignmentStatus, "unverified-manual-reference");
});


test("teacher review refuses malformed shared evidence without overwriting original bytes", () => {
  const raw = "{broken response history";
  const harness = createHarness(raw, "raw");
  harness.api.review(0, "approved");
  assert.equal(harness.values.get("pacificEducationActivityResponses"), raw);
  assert.equal(harness.events.some((event) => event.type === "pacificEducationTeacherReviewCompleted"), false);
  assert.equal(harness.getProgressCalls(), 0);
});

test("teacher review retains more than 500 historical responses after one review", () => {
  const records = Array.from({ length: 520 }, (_, i) => ({
    responseId: "old-" + i, studentId: "STU-001", classId: "CLASS-REF-1",
    subject: "English", term: "Term 1", day: i + 1,
    questionText: "Question " + i, response: "Answer " + i,
    reviewStatus: i === 519 ? "pending-teacher-review" : "teacher-approved"
  }));
  const harness = createHarness(records);
  harness.api.review(519, "approved");
  const saved = JSON.parse(harness.values.get("pacificEducationActivityResponses"));
  assert.equal(saved.length, 520);
  assert.equal(saved[0].responseId, "old-0");
  assert.equal(saved[519].reviewStatus, "teacher-approved");
});


test("teacher manual answer writer refuses malformed history and does not truncate it", () => {
  const manual = fs.readFileSync("src/js/pacificEducationTeacherQuickManualAnswer.js", "utf8");
  assert.match(manual, /responsesRaw = window\.localStorage\.getItem\(RESPONSES_KEY\)/);
  assert.match(manual, /if \(!Array\.isArray\(responses\)\) throw/);
  assert.match(manual, /JSON\.stringify\(responses\)/);
  assert.doesNotMatch(manual, /responses\.slice\(-500\)/);
});

test("role activity review linking refuses malformed history and retains all rows", () => {
  const rolePacks = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");
  assert.match(rolePacks, /rawReviewRows = global\.localStorage\.getItem\(reviewKey\)/);
  assert.match(rolePacks, /if \(!Array\.isArray\(reviewRows\)\) throw/);
  assert.match(rolePacks, /JSON\.stringify\(reviewRows\)/);
  assert.doesNotMatch(rolePacks, /reviewRows\.slice\(-500\)/);
});

test("camera evidence refuses malformed shared response history before saving", () => {
  const camera = fs.readFileSync("src/js/pacificEducationCameraEvidence.js", "utf8");
  assert.match(camera, /return Array\.isArray\(value\) \? value : null/);
  assert.match(camera, /if \(!items\)/);
  assert.match(camera, /Stored learner evidence is unreadable/);
});


test("evidence-based ability refuses malformed learner evidence instead of treating it as empty", () => {
  const ability = fs.readFileSync("src/js/pacificEducationEvidenceBasedAbility.js", "utf8");
  assert.match(ability, /return Array\.isArray\(v\)\?v:null/);
  assert.match(ability, /evidence-storage-unreadable/);
  assert.match(ability, /Stored learner evidence is unreadable/);
  assert.match(ability, /if\(!items\) return \{success:false,error:"Stored examination history is unreadable/);
  assert.match(ability, /if\(!items\) return \{success:false,error:"Stored teacher review history is unreadable/);
  assert.doesNotMatch(ability, /items\.slice\(-2000\)/);
});


test("role activity does not advance daily progress when teacher-review linking fails", () => {
  const rolePacks = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");
  assert.match(rolePacks, /if \(reviewLinked\) \{/);
  assert.match(rolePacks, /rawProgress = global\.localStorage\.getItem\(progressKey\)/);
  assert.match(rolePacks, /Array\.isArray\(progress\)/);
  assert.match(rolePacks, /if \(progressSaved\)/);
  assert.doesNotMatch(rolePacks, /JSON\.parse\(global\.localStorage\.getItem\(progressKey\) \|\| "\{\}"\) \|\| \{\}/);
});


test("teacher review refuses to proceed when shared home-submission history is unreadable", () => {
  const responses = [{
    responseId: "response-home-corruption",
    studentId: "STU-001",
    classId: "CLASS-REF-1",
    subject: "English",
    term: "Term 1",
    day: 1,
    reviewStatus: "pending-teacher-review"
  }];
  const rawHome = "{broken home history";
  const harness = createHarness(responses, undefined, rawHome, "raw");
  harness.api.review(0, "approved");
  assert.deepEqual(JSON.parse(harness.values.get("pacificEducationActivityResponses")), responses);
  assert.equal(harness.values.get("pacificEducationHomeSubmissions"), rawHome);
  assert.equal(harness.events.some((event) => event.type === "pacificEducationTeacherReviewCompleted"), false);
  assert.equal(harness.getProgressCalls(), 0);
});


test("teacher manual answer verifies persisted response before clearing fields or emitting success", () => {
  const manual = fs.readFileSync("src/js/pacificEducationTeacherQuickManualAnswer.js", "utf8");
  const writeAt = manual.indexOf("window.localStorage.setItem(RESPONSES_KEY, JSON.stringify(responses))");
  const verifyAt = manual.indexOf("var verifyRaw = window.localStorage.getItem(RESPONSES_KEY)", writeAt);
  const successAt = manual.indexOf('status.textContent = "Answer saved to the local Teacher Review Queue', writeAt);
  const clearAt = manual.indexOf('question.control.value = "";', successAt);
  const eventAt = manual.indexOf("pacificEducationTeacherManualAnswerSaved", writeAt);
  assert.ok(writeAt >= 0);
  assert.ok(verifyAt > writeAt);
  assert.ok(successAt > verifyAt);
  assert.ok(clearAt > successAt);
  assert.ok(eventAt > verifyAt);
  assert.match(manual, /item\.teacherEnteredAnswer === true/);
  assert.match(manual, /could not verify the saved answer/);
});


test("teacher review is read-back verified before adaptive or completion events", () => {
  const writeAt = source.indexOf("if(!write(KEY,a))return;");
  const verifyAt = source.indexOf("var verifiedRows=read(KEY)", writeAt);
  const eventAt = source.indexOf("applyAdaptiveReview(a[index],status)", writeAt);
  const progressAt = source.indexOf("PacificEducationDailyProgressRecorder.recordPractised", writeAt);
  const completeAt = source.indexOf("pacificEducationTeacherReviewCompleted", writeAt);
  assert.ok(writeAt >= 0);
  assert.ok(verifyAt > writeAt);
  assert.ok(source.indexOf("verifiedItem.responseId!==a[index].responseId", verifyAt) > verifyAt);
  assert.ok(source.indexOf("verifiedItem.reviewStatus!==a[index].reviewStatus", verifyAt) > verifyAt);
  assert.ok(eventAt > verifyAt);
  assert.ok(progressAt > eventAt);
  assert.ok(completeAt > verifyAt);
  assert.match(source, /window\.localStorage\.getItem\(k\)===serialized/);
});
