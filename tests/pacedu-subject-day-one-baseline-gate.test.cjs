const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationTermBaselineAssessment.js", "utf8");

function load(subject = "Science", bank = null, withStudent = true) {
  const target = { textContent: "", firstChild: null };
  const document = {
    readyState: "complete",
    getElementById(id) { return id === "pacificEducationTermBaseline" ? target : null; },
    createElement() { return {}; },
    addEventListener() {},
    dispatchEvent() {}
  };
  const store = new Map([
    ["pacificEducationLevel", "Class 3"],
    ["pacificEducationSubject", subject],
    ["pacificEducationTerm", "Term 1"]
  ]);
  const localStorage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); }
  };
  const window = {};
  if (withStudent) window.PacificEducationCore = { getState() { return { student: { studentId: "test-learner" } }; } };
  if (bank) window.PacificEducationSubjectBaselineBank = bank;
  const context = {
    window, document, localStorage, Object, Array, String, Number, Math, Date,
    SpeechSynthesisUtterance: function (text) { this.text = text; },
    CustomEvent: function (name, options) { this.type = name; this.detail = options.detail; }
  };
  vm.runInNewContext(source, context);
  return { api: window.PacificEducationTermBaselineAssessment, target, store };
}

test("baseline refuses generic questions when the selected subject has no subject-specific bank", () => {
  const { api, target, store } = load("Science");
  assert.equal(api.hasSubjectSpecificAssessment(), false);
  assert.equal(api.start(), false);
  assert.match(target.textContent, /subject-specific Day 1 assessment/i);
  assert.match(target.textContent, /No generic substitute/i);
  assert.equal(store.get("pacificEducationTermBaselineAssessments"), undefined);
});

test("baseline provider must return matching level and subject with non-empty questions", () => {
  const invalidSubject = load("Science", {
    getAssessment() { return { level: "Class 3", subjectId: "English", questions: [{ skill: "x", q: "x" }] }; }
  });
  assert.equal(invalidSubject.api.hasSubjectSpecificAssessment(), false);
  assert.equal(invalidSubject.api.start(), false);

  const invalidLevel = load("Science", {
    getAssessment() { return { level: "Class 2", subjectId: "Science", questions: [{ skill: "x", q: "x" }] }; }
  });
  assert.equal(invalidLevel.api.hasSubjectSpecificAssessment(), false);
});

test("baseline bank must include a marking guide and be production eligible", () => {
  const missingGuide = load("Science", {
    getAssessment() {
      return { level: "Class 3", subjectId: "Science", questions: [{ skill: "x", q: "x" }], productionEligible: true };
    }
  });
  assert.equal(missingGuide.api.hasSubjectSpecificAssessment(), false);

  const notReleased = load("Science", {
    getAssessment() {
      return { level: "Class 3", subjectId: "Science", questions: [{ skill: "x", q: "x" }], markingGuide: ["review"], productionEligible: false };
    }
  });
  assert.equal(notReleased.api.hasSubjectSpecificAssessment(), false);
});


test("baseline requires explicit learner/session context and never assigns demo defaults", () => {
  assert.doesNotMatch(source, /pilot-student-demo/);
  assert.doesNotMatch(source, /\|\|\s*"Class 1"/);
  assert.doesNotMatch(source, /\|\|\s*"English"/);
  assert.doesNotMatch(source, /\|\|\s*"Term 1"/);
  assert.match(source, /function contextReady\(c\)/);
  assert.match(source, /valid learner session and select the learner level, subject and term/i);
});

test("baseline does not store learner voice recordings and supports accessible recorded response modes", () => {
  assert.doesNotMatch(source, /FileReader|readAsDataURL|audioDataUrl|peBaselineAudio/);
  for (const mode of ["oral-scribed", "practical-observation", "picture-object", "aac"]) {
    assert.ok(source.includes(mode), "missing response mode " + mode);
  }
  assert.match(source, /teacher-scribed\/observed evidence/i);
});


test("baseline blocks start when learner session is missing", () => {
  const { api, target } = load("Science", null, false);
  assert.equal(api.hasSubjectSpecificAssessment(), false);
  assert.equal(api.start(), false);
  assert.match(target.textContent, /valid learner session/i);
});
