const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function load(raw, failWrite) {
  const values = new Map();
  if (raw !== undefined) values.set("pacificEducationHomeSubmissions", raw);
  let writes = 0;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { writes += 1; if (failWrite) throw new Error("quota exceeded"); values.set(key, String(value)); }
  };
  const window = {
    localStorage,
    PacificEducationTeacherClassRosterContext: { getClassId() { return "class-test"; }, getClass() { return { level: "Class 1" }; } },
    PacificEducationCore: { getState() { return { student: { id: "student-test", name: "Test learner" } }; } }
  };
  const context = { window, localStorage, Date, Math, console, alert() {}, document: { getElementById() { return null; } } };
  context.globalThis = context;
  vm.runInNewContext(fs.readFileSync("src/js/assessments.js", "utf8"), context);
  return { api: window.PacificEducationAssessments, values, get writes() { return writes; } };
}

test("malformed home submissions block formal audio writes and preserve original bytes", () => {
  const raw = "{broken submissions";
  const loaded = load(raw);
  assert.equal(loaded.api.audioEvidenceStorageStatus().readable, false);
  const result = loaded.api.saveAudioEvidence("alphabet", 1, "Q", "A", "data:audio/test;base64,AA==");
  assert.equal(result.success, false);
  assert.equal(result.reason, "HOME_SUBMISSIONS_UNREADABLE");
  assert.equal(loaded.values.get("pacificEducationHomeSubmissions"), raw);
  assert.equal(loaded.writes, 0);
});

test("wrong-shaped home submissions block writes without replacing stored object", () => {
  const raw = JSON.stringify({ old: "evidence" });
  const loaded = load(raw);
  assert.equal(loaded.api.saveAudioEvidence("phonics", 1, "Q", "A", "data:audio/test;base64,AA==").success, false);
  assert.equal(loaded.values.get("pacificEducationHomeSubmissions"), raw);
  assert.equal(loaded.writes, 0);
});

test("formal audio append preserves every existing record beyond the former 100-row cap", () => {
  const records = Array.from({ length: 125 }, (_, i) => ({ submissionId: "old-" + i }));
  const loaded = load(JSON.stringify(records));
  const result = loaded.api.saveAudioEvidence("alphabet", 2, "Q", "A", "data:audio/test;base64,AA==");
  assert.equal(result.success, true);
  const saved = JSON.parse(loaded.values.get("pacificEducationHomeSubmissions"));
  assert.equal(saved.length, 126);
  assert.equal(saved[0].submissionId, "old-0");
  assert.equal(saved[124].submissionId, "old-124");
  assert.equal(saved[125].type, "formal-assessment-audio");
});

test("failed quota write is reported and leaves previous audio evidence unchanged", () => {
  const raw = JSON.stringify([{ submissionId: "keep-me" }]);
  const loaded = load(raw, true);
  const result = loaded.api.saveAudioEvidence("alphabet", 1, "Q", "A", "data:audio/test;base64,AA==");
  assert.equal(result.success, false);
  assert.equal(result.reason, "HOME_SUBMISSIONS_WRITE_FAILED");
  assert.equal(loaded.values.get("pacificEducationHomeSubmissions"), raw);
});

test("missing home submission store is a valid new store", () => {
  const loaded = load();
  const result = loaded.api.saveAudioEvidence("phonics", 1, "Q", "A", "data:audio/test;base64,AA==");
  assert.equal(result.success, true);
  assert.equal(JSON.parse(loaded.values.get("pacificEducationHomeSubmissions")).length, 1);
});
