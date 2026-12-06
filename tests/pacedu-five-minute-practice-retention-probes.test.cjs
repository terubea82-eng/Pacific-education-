"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function harness(failWrites) {
  const values = new Map();
  const writes = [];
  const events = [];
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (failWrites) throw new Error("synthetic quota exceeded");
      writes.push([key, String(value)]);
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  const document = { dispatchEvent(event) { events.push(event); } };
  const CustomEvent = function(type, init) { this.type = type; this.detail = init && init.detail; };
  const window = { localStorage, document };
  const context = { window, localStorage, document, CustomEvent, console, Date, Math, JSON, Object, Array, String, Number, parseInt, isNaN };
  const source = fs.readFileSync(path.join(__dirname, "..", "js/fiveMinutePractice.js"), "utf8");
  vm.runInNewContext(source, context, { filename: "js/fiveMinutePractice.js" });
  return { context, values, writes, events, raw(key) { return values.get(key); } };
}

test("Five-minute practice completion preserves existing days", () => {
  const key = "pacificEducationFiveMinutePractice";
  const h = harness(false);
  h.values.set(key, JSON.stringify({ "1": { completed: true, completedAt: "synthetic-date-1" } }));
  assert.equal(h.context.completeFiveMinutePractice(2), true);
  const saved = JSON.parse(h.raw(key));
  assert.equal(saved["1"].completed, true);
  assert.equal(saved["2"].completed, true);
});

test("Five-minute practice malformed history is not silently replaced", () => {
  const key = "pacificEducationFiveMinutePractice";
  const malformed = '{"1":';
  const h = harness(false);
  h.values.set(key, malformed);
  const result = h.context.completeFiveMinutePractice(2);
  assert.equal(result, false, "malformed history must block completion rather than report a saved result");
  assert.equal(h.raw(key), malformed, "malformed source bytes must remain unchanged");
  assert.equal(h.writes.length, 0, "no write may occur when the stored history cannot be parsed");
});

test("Five-minute practice quota failure is surfaced to caller", () => {
  const key = "pacificEducationFiveMinutePractice";
  const h = harness(true);
  h.values.set(key, JSON.stringify({ "1": { completed: true } }));
  const before = h.raw(key);
  assert.equal(h.context.completeFiveMinutePractice(2), false);
  assert.equal(h.raw(key), before);
  assert.equal(h.writes.length, 0);
});

test("Five-minute practice status and progress reads never rewrite malformed source bytes", () => {
  const key = "pacificEducationFiveMinutePractice";
  const malformed = '{"1":';
  const h = harness(false);
  h.values.set(key, malformed);
  h.context.getFiveMinutePracticeStatus(1);
  h.context.getFiveMinutePracticeProgress();
  assert.equal(h.raw(key), malformed);
  assert.equal(h.writes.length, 0);
});

test("Five-minute practice reset-day must not replace malformed history", () => {
  const key = "pacificEducationFiveMinutePractice";
  const malformed = '{"1":';
  const h = harness(false);
  h.values.set(key, malformed);
  assert.equal(h.context.resetFiveMinutePracticeDay(1), false,
    "reset-day must fail closed when history cannot be parsed");
  assert.equal(h.raw(key), malformed, "reset-day must preserve original malformed bytes");
  assert.equal(h.writes.length, 0, "reset-day must not write a replacement history");
});

test("Five-minute practice reset-day must not replace wrong-shape history", () => {
  const key = "pacificEducationFiveMinutePractice";
  const wrongShape = '["synthetic-record"]';
  const h = harness(false);
  h.values.set(key, wrongShape);
  assert.equal(h.context.resetFiveMinutePracticeDay(1), false,
    "reset-day must fail closed when the stored top-level shape is invalid");
  assert.equal(h.raw(key), wrongShape, "reset-day must preserve original wrong-shape bytes");
  assert.equal(h.writes.length, 0, "reset-day must not write a replacement history");
});
