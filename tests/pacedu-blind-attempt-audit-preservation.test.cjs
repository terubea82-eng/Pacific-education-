const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function load(raw) {
  const values = new Map();
  if (raw !== undefined) values.set("pacificEducationBlindAttemptAuditV1", raw);
  const document = {
    readyState: "loading",
    getElementById() { return null; },
    addEventListener() {},
  };
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
  const sessionStorage = { getItem() { return "teacher"; } };
  const window = { addEventListener() {}, PacificEducationSpeech: null };
  const context = { window, document, localStorage, sessionStorage, navigator: {}, Date, Math, setTimeout() {}, Blob, FileReader: function(){} };
  context.globalThis = context;
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationBlindAttemptProtocol.js", "utf8"), context);
  return { api: window.PacificEducationBlindAttemptProtocol, values };
}

test("malformed blind-attempt audit is reported unreadable without replacing bytes", () => {
  const malformed = "{broken blind audit";
  const { api, values } = load(malformed);
  const status = api.auditStorageStatus();
  assert.equal(status.readable, false);
  assert.equal(status.requiresManualReview, true);
  assert.equal(status.recordCount, null);
  assert.equal(values.get("pacificEducationBlindAttemptAuditV1"), malformed);
});

test("wrong-shaped blind-attempt audit is not treated as an empty list", () => {
  const wrongShape = JSON.stringify({ attempt: "old" });
  const { api, values } = load(wrongShape);
  assert.equal(api.auditStorageStatus().readable, false);
  assert.equal(values.get("pacificEducationBlindAttemptAuditV1"), wrongShape);
});

test("missing blind-attempt audit is a valid empty store", () => {
  const { api } = load();
  const status = api.auditStorageStatus();
  assert.equal(status.readable, true);
  assert.equal(status.recordCount, 0);
});

test("voice answer submission is gated by a successful audit write and has no 500-record truncation", () => {
  const source = fs.readFileSync("src/js/pacificEducationBlindAttemptProtocol.js", "utf8");
  assert.match(source, /if\(!auditResult\.success\)[\s\S]*nothing was submitted/);
  assert.doesNotMatch(source, /a\.length\s*>\s*500|slice\(-500\)/);
});
