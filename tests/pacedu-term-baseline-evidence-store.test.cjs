const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const baselineSource = fs.readFileSync("src/js/pacificEducationTermBaselineAssessment.js", "utf8");
const storeSource = fs.readFileSync("src/js/paceduEvidenceStore.js", "utf8");

function harness(raw) {
  const values = new Map();
  if (raw !== undefined) values.set("pacificEducationTermBaselineAssessments", raw);
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); }
  };
  const queues = new Map();
  const window = {
    localStorage,
    navigator: { locks: { request(name, options, callback) {
      const previous = queues.get(name) || Promise.resolve();
      const next = previous.then(callback);
      queues.set(name, next.catch(() => {}));
      return next;
    } } },
    PacificEducationCore: { getState() { return { student: { studentId: "STU-1" } }; } }
  };
  const document = { readyState: "complete", getElementById() { return null; } };
  const context = { window, document, localStorage, Promise, Date, JSON, Object, Array, String, Number, encodeURIComponent };
  vm.runInNewContext(storeSource, context);
  vm.runInNewContext(baselineSource, context);
  return { api: window.PacificEducationTermBaselineAssessment, values };
}

test("baseline assessment uses protected append-only storage and keeps historical attempts", () => {
  assert.match(baselineSource, /store\.append\(KEY,x\)/);
  assert.doesNotMatch(baselineSource, /slice\(-500\)/);
  assert.doesNotMatch(baselineSource, /catch\(e\)\{return \[\];\}/);
  assert.match(baselineSource, /Retry saving baseline evidence/);
});

test("current baseline selects the latest matching term record without deleting history", () => {
  const records = [
    { id: "old", studentId: "STU-1", level: "Class 1", term: "Term 1", completedAt: "2026-01-01T00:00:00Z" },
    { id: "new", studentId: "STU-1", level: "Class 1", term: "Term 1", completedAt: "2026-02-01T00:00:00Z" },
    { id: "other", studentId: "STU-2", level: "Class 1", term: "Term 1", completedAt: "2026-03-01T00:00:00Z" }
  ];
  const h = harness(JSON.stringify(records));
  assert.equal(h.api.current().id, "new");
  assert.equal(JSON.parse(h.values.get("pacificEducationTermBaselineAssessments")).length, 3);
});

test("corrupt baseline evidence blocks progression and preserves the original bytes", () => {
  const raw = "{baseline-corrupt";
  const h = harness(raw);
  assert.equal(h.api.gate(1), true);
  assert.throws(() => h.api.current(), /EVIDENCE_STORE_CORRUPT/);
  assert.equal(h.values.get("pacificEducationTermBaselineAssessments"), raw);
  const quarantine = [...h.values.keys()].find((key) => key.startsWith("paceduEvidenceQuarantineV1:"));
  assert.equal(h.values.get(quarantine), raw);
});
