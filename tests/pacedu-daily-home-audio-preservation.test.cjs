const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadHome(raw, rawResponses) {
  const values = new Map();
  if (raw !== undefined) values.set("pacificEducationHomeSubmissions", raw);
  if (rawResponses !== undefined) values.set("pacificEducationActivityResponses", rawResponses);
  let homeWrites = 0;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (key === "pacificEducationHomeSubmissions") homeWrites += 1; values.set(key, String(value)); }
  };
  const input = { files: [{ name: "voice.webm" }] };
  const document = { getElementById(id) { return id === "peActivityAudio" ? input : null; } };
  class FileReader {
    readAsDataURL() { this.result = "data:audio/test;base64,AA=="; this.onload(); }
  }
  const window = { localStorage, sessionStorage: { getItem() { return null; } }, showLesson() {} };
  const context = { window, document, localStorage, FileReader, Date, Math, console, JSON, Object, Array, String, Number };
  context.globalThis = context;
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationLearnerActivityRuntime.js", "utf8"), context);
  window.PacificEducationActivity.answer("short_answer", 1, "spoken answer");
  return { values, get homeWrites() { return homeWrites; } };
}

test("daily audio submission refuses malformed shared home history without overwriting it", () => {
  const raw = "{broken";
  const loaded = loadHome(raw);
  assert.equal(loaded.values.get("pacificEducationHomeSubmissions"), raw);
  assert.equal(loaded.homeWrites, 0);
  assert.equal(loaded.values.has("pacificEducationActivityResponses"), false);
});

test("daily audio submission refuses wrong-shaped shared home history", () => {
  const raw = JSON.stringify({ prior: "evidence" });
  const loaded = loadHome(raw);
  assert.equal(loaded.values.get("pacificEducationHomeSubmissions"), raw);
  assert.equal(loaded.homeWrites, 0);
  assert.equal(loaded.values.has("pacificEducationActivityResponses"), false);
});

test("daily audio append retains all existing shared home submissions", () => {
  const prior = Array.from({ length: 125 }, (_, i) => ({ submissionId: "prior-" + i }));
  const loaded = loadHome(JSON.stringify(prior));
  const saved = JSON.parse(loaded.values.get("pacificEducationHomeSubmissions"));
  assert.equal(saved.length, 126);
  assert.equal(saved[0].submissionId, "prior-0");
  assert.equal(saved[124].submissionId, "prior-124");
  assert.equal(saved[125].type, "daily-activity-audio");
  assert.equal(loaded.homeWrites, 1);
});


test("daily audio submission refuses malformed shared response history before writing either store", () => {
  const rawHome = JSON.stringify([{ submissionId: "keep-home" }]);
  const rawResponses = "{broken";
  const loaded = loadHome(rawHome, rawResponses);
  assert.equal(loaded.values.get("pacificEducationHomeSubmissions"), rawHome);
  assert.equal(loaded.values.get("pacificEducationActivityResponses"), rawResponses);
  assert.equal(loaded.homeWrites, 0);
});

test("daily activity response append retains all prior records beyond the former 500-row cap", () => {
  const prior = Array.from({ length: 620 }, (_, i) => ({ responseId: "prior-" + i }));
  const loaded = loadHome(null, JSON.stringify(prior));
  const saved = JSON.parse(loaded.values.get("pacificEducationActivityResponses"));
  assert.equal(saved.length, 621);
  assert.equal(saved[0].responseId, "prior-0");
  assert.equal(saved[619].responseId, "prior-619");
  assert.equal(saved[620].type, "short_answer");
});
