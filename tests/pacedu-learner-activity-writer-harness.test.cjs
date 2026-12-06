"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const sourcePath = path.join(__dirname, "..", "src", "js", "pacificEducationLearnerActivityRuntime.js");
const source = fs.readFileSync(sourcePath, "utf8");
const KEY = "pacificEducationActivityResponses";

function loadRuntime(initialRaw, options = {}) {
  let raw = initialRaw;
  const writes = [];
  const localStorage = {
    getItem(key) { return key === KEY ? raw : null; },
    setItem(key, value) {
      if (options.failWrites) throw new Error("synthetic quota exceeded");
      if (key === KEY) raw = String(value);
      writes.push({ key, value: String(value) });
    }
  };
  const sessionStorage = { getItem() { return null; } };
  const document = {
    addEventListener() {},
    dispatchEvent() {},
    getElementById() { return null; }
  };
  const window = { localStorage, sessionStorage };
  const context = {
    window, document, localStorage, sessionStorage,
    CustomEvent: function CustomEvent(type, init) { this.type = type; this.detail = init && init.detail; },
    Date, JSON, Array, Object, String, Number, Math
  };
  vm.runInNewContext(source, context, { filename: sourcePath });
  return { api: window.PacificEducationActivity, getRaw: () => raw, writes };
}

test("actual learner activity writer preserves every older response beyond 500", () => {
  const records = Array.from({ length: 501 }, (_, i) => ({
    responseId: "synthetic-" + (i + 1),
    response: "synthetic learner evidence " + (i + 1),
    reviewStatus: "pending-teacher-review"
  }));
  const harness = loadRuntime(JSON.stringify(records));
  harness.api.answer("short_answer", 1, "synthetic new answer");
  const saved = JSON.parse(harness.getRaw());
  assert.equal(saved.length, 502, "new response must append without truncating earlier evidence");
  assert.equal(saved[0].responseId, "synthetic-1", "oldest learner evidence must remain");
  assert.equal(saved[501].response, "synthetic new answer");
});

test("malformed shared storage is not silently replaced during learner response save", () => {
  const malformed = "{synthetic-invalid-json";
  const harness = loadRuntime(malformed);
  assert.doesNotThrow(() => harness.api.answer("short_answer", 1, "synthetic answer"));
  assert.equal(harness.getRaw(), malformed, "malformed original bytes must remain intact");
  assert.equal(harness.writes.length, 0);
});

test("synthetic quota failure leaves original learner evidence unchanged", () => {
  const original = JSON.stringify([{ responseId: "synthetic-preserved" }]);
  const harness = loadRuntime(original, { failWrites: true });
  assert.throws(() => harness.api.answer("short_answer", 1, "synthetic answer"));
  assert.equal(harness.getRaw(), original);
});
