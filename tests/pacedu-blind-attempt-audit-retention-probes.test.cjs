"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../src/js/pacificEducationBlindAttemptProtocol.js"),
  "utf8"
);

function makeHarness(initialValue, options = {}) {
  const values = new Map();
  const key = "pacificEducationBlindAttemptAuditV1";
  if (initialValue !== undefined) values.set(key, initialValue);
  const writes = [];
  const localStorage = {
    getItem(name) { return values.has(name) ? values.get(name) : null; },
    setItem(name, value) {
      if (options.failWrites) throw new Error("synthetic quota exceeded");
      writes.push([name, String(value)]);
      values.set(name, String(value));
    }
  };
  const recognitions = [];
  class SyntheticRecognition {
    constructor() { recognitions.push(this); }
    start() {}
    abort() {}
  }
  const document = {
    readyState: "loading",
    addEventListener() {},
    getElementById() { return null; }
  };
  const window = {
    localStorage,
    SpeechRecognition: SyntheticRecognition,
    PacificEducationActivity: { answer() {} },
    addEventListener() {}
  };
  vm.runInNewContext(source, {
    window,
    document,
    localStorage,
    sessionStorage: { getItem() { return "student"; } },
    navigator: {},
    setTimeout() {},
    Date,
    Math,
    Object,
    Array,
    JSON,
    String,
    Number,
    Promise,
    console
  }, { filename: "pacificEducationBlindAttemptProtocol.js" });
  return {
    api: window.PacificEducationBlindAttemptProtocol,
    recognitions,
    writes,
    raw() { return values.get(key); }
  };
}

function submitSyntheticAttempt(h) {
  h.api.start();
  assert.equal(h.recognitions.length, 1, "voice capture should start");
  h.recognitions[0].onresult({
    results: [[{ transcript: "synthetic learner response" }]]
  });
  h.api.confirm();
}

test("blind-attempt audit append preserves all prior attempts beyond 500", () => {
  const existing = Array.from({ length: 501 }, (_, i) => ({ attemptId: "old-" + i }));
  const h = makeHarness(JSON.stringify(existing));
  submitSyntheticAttempt(h);
  const saved = JSON.parse(h.raw());
  assert.equal(saved.length, 502);
  assert.equal(saved[0].attemptId, "old-0");
  assert.equal(saved[500].attemptId, "old-500");
  assert.equal(saved[501].confirmed, true);
});

test("malformed blind-attempt audit bytes are not replaced by a new save", () => {
  const malformed = '[{"attemptId":';
  const h = makeHarness(malformed);
  submitSyntheticAttempt(h);
  assert.equal(h.raw(), malformed);
  assert.equal(h.writes.length, 0);
});

test("blind-attempt audit quota failure leaves original evidence unchanged", () => {
  const original = JSON.stringify([{ attemptId: "preserve-me" }]);
  const h = makeHarness(original, { failWrites: true });
  submitSyntheticAttempt(h);
  assert.equal(h.raw(), original);
  assert.equal(h.writes.length, 0);
});
