const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function load(raw) {
  const values = new Map();
  if (raw !== undefined) values.set("pacificEducationTermBaselineAssessments", raw);
  const target = { textContent: "", firstChild: null };
  const document = {
    readyState: "loading",
    getElementById(id) { return id === "pacificEducationTermBaseline" ? target : null; },
    addEventListener() {},
    createElement() { return { appendChild() {}, setAttribute() {}, style: {} }; },
    dispatchEvent() {},
  };
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
  const window = { addEventListener() {}, speechSynthesis: null };
  const context = { window, document, localStorage, sessionStorage: { getItem() { return null; } }, CustomEvent: function(){}, Date, Math };
  context.globalThis = context;
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationTermBaselineAssessment.js", "utf8"), context);
  return { api: window.PacificEducationTermBaselineAssessment, target, values };
}

test("malformed baseline history blocks a new baseline and preserves original bytes", () => {
  const malformed = "{broken baseline history";
  const { api, target, values } = load(malformed);
  const status = api.storageStatus();
  assert.equal(status.readable, false);\n  assert.equal(status.requiresManualReview, true);
  assert.equal(api.gate(1), false);\n  assert.equal(api.current(), null);\n  assert.equal(api.isComplete(), false);
  assert.equal(api.start(), false);
  assert.match(target.textContent, /preserved.*Manual review is required/i);
  assert.equal(values.get("pacificEducationTermBaselineAssessments"), malformed);
});

test("wrong-shaped baseline history blocks writes and remains unchanged", () => {
  const wrongShape = JSON.stringify({ old: "record" });
  const { api, target, values } = load(wrongShape);
  assert.equal(api.storageStatus().readable, false);
  assert.equal(api.start(), false);
  assert.match(target.textContent, /preserved/i);
  assert.equal(values.get("pacificEducationTermBaselineAssessments"), wrongShape);
});

test("missing baseline history remains a valid empty store", () => {
  const { api } = load();
  assert.equal(api.storageStatus().readable, true);
  assert.equal(api.gate(1), true);
});
