const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadEngine(options = {}) {
  const values = new Map();
  if (options.raw !== undefined) values.set("pacificEducationCurriculumCoverage", options.raw);
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (options.failWrite) throw new Error("quota");
      values.set(key, String(value));
      if (options.corruptReadBack) values.set(key, "[]");
    }
  };
  const window = { localStorage };
  vm.runInNewContext(
    fs.readFileSync("src/js/pacificEducationCurriculumCoverageEngine.js", "utf8"),
    { window, Date, JSON, Math, String, Number, Object, Array }
  );
  return { api: window.PacificEducationCurriculumCoverageEngine, values };
}

const input = {
  indicatorId: "SYNTHETIC-INDICATOR",
  classId: "SYNTHETIC-CLASS",
  studentId: "SYNTHETIC-STUDENT",
  status: "taught",
  evidenceType: "daily-lesson"
};

test("coverage history is appended without the former 5000-record cap", () => {
  const history = Array.from({ length: 5005 }, (_, i) => ({
    indicatorId: "OLD-" + i, classId: "OLD-CLASS", studentId: "OLD-STUDENT",
    status: "taught", evidenceType: "daily-lesson"
  }));
  const { api, values } = loadEngine({ raw: JSON.stringify(history) });
  const result = api.record(input);
  assert.equal(result.success, true);
  const saved = JSON.parse(values.get("pacificEducationCurriculumCoverage"));
  assert.equal(saved.length, 5006);
  assert.equal(saved[0].indicatorId, "OLD-0");
  assert.equal(saved[5004].indicatorId, "OLD-5004");
  assert.equal(saved[5005].indicatorId, "SYNTHETIC-INDICATOR");
});

test("malformed coverage history fails closed and preserves original bytes", () => {
  const malformed = "{malformed coverage";
  const { api, values } = loadEngine({ raw: malformed });
  const result = api.record(input);
  assert.equal(result.success, false);
  assert.match(result.error, /unreadable/i);
  assert.equal(values.get("pacificEducationCurriculumCoverage"), malformed);
});

test("coverage write failure cannot return success", () => {
  const { api } = loadEngine({ failWrite: true });
  const result = api.record(input);
  assert.equal(result.success, false);
  assert.match(result.error, /verified/i);
});

test("coverage read-back mismatch cannot return success", () => {
  const { api } = loadEngine({ corruptReadBack: true });
  const result = api.record(input);
  assert.equal(result.success, false);
  assert.match(result.error, /verified/i);
});

test("daily progress completion event is gated behind successful verified coverage records", () => {
  const source = fs.readFileSync("src/js/pacificEducationDailyProgressRecorder.js", "utf8");
  const guard = source.indexOf("var failedRecord = records.find");
  const failureReturn = source.indexOf("success: false", guard);
  const completionEvent = source.indexOf("pacificEducationDailyProgressRecorded");
  const successReturn = source.indexOf("success: true", completionEvent);
  assert.ok(guard >= 0);
  assert.ok(failureReturn > guard);
  assert.ok(completionEvent > failureReturn);
  assert.ok(successReturn > completionEvent);
  assert.match(source, /partialEvidenceMayExist: true/);
});


test("coverage read APIs fail closed on malformed storage without throwing or presenting empty history", () => {
  const malformed = "{malformed coverage";
  const { api, values } = loadEngine({ raw: malformed });
  assert.equal(api.get("SYNTHETIC-INDICATOR", "SYNTHETIC-STUDENT", "SYNTHETIC-CLASS"), null);
  assert.equal(api.list({ classId: "SYNTHETIC-CLASS" }), null);
  assert.equal(api.getRemaining({ classId: "SYNTHETIC-CLASS" }), null);
  const summary = api.summarize({ classId: "SYNTHETIC-CLASS" });
  assert.equal(summary.storageUnreadable, true);
  const validation = api.validate();
  assert.equal(validation.valid, false);
  assert.equal(validation.storageUnreadable, true);
  assert.equal(values.get("pacificEducationCurriculumCoverage"), malformed);
});
