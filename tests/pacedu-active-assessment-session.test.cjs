const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("js/assessments.js", "utf8");

function loadAssessmentEngine() {
  let uuid = 0;
  const dashboard = { innerHTML: "" };
  const storage = new Map();
  const window = {
    crypto: { randomUUID() { uuid += 1; return "session-" + uuid; } },
    localStorage: {
      getItem(key) { return storage.has(key) ? storage.get(key) : null; },
      setItem(key, value) { storage.set(key, String(value)); }
    },
    PacificEducationCore: {
      identity: { isAuthorized() { return true; } },
      getState() { return { lesson: { day: 30, subject: "English", term: "Term 1" } }; }
    },
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "class-1"; }
    }
  };
  const document = {
    getElementById(id) { return id === "assessmentDashboard" ? dashboard : null; },
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
  vm.runInNewContext(source, {
    window, document, console, Date, Math, JSON, String, Number, Array, Object
  });
  return { window, dashboard };
}

test("starting another formal assessment cannot replace the active learner session", () => {
  const { window } = loadAssessmentEngine();

  assert.equal(window.startAlphabetAssessment(), true);
  const active = window.currentAssessment;
  assert.ok(active);
  assert.equal(active.currentQuestion, 0);

  assert.equal(window.startAlphabetAssessment(), false);
  assert.equal(window.currentAssessment, active);
  assert.equal(window.currentAssessment.assessmentId, active.assessmentId);
  assert.equal(window.currentAssessment.currentQuestion, 0);
});
