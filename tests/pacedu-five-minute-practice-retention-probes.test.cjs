"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function harness(failWrites, failReads) {
  const values = new Map();
  const writes = [];
  const events = [];
  const localStorage = {
    getItem(key) {
      if (failReads) throw new Error("synthetic storage read failure");
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      if (failWrites) throw new Error("synthetic quota exceeded");
      writes.push([key, String(value)]);
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  const makeElement = (tagName) => ({
    tagName,
    children: [],
    attributes: {},
    disabled: false,
    textContent: "",
    setAttribute(name, value) { this.attributes[name] = String(value); },
    appendChild(child) { this.children.push(child); return child; },
    addEventListener(type, callback) { this["on" + type] = callback; }
  });
  const document = {
    dispatchEvent(event) { events.push(event); },
    createElement: makeElement
  };
  const CustomEvent = function(type, init) { this.type = type; this.detail = init && init.detail; };
  const window = { localStorage, document };
  const context = { window, localStorage, document, CustomEvent, console, Date, Math, JSON, Object, Array, String, Number, parseInt, isNaN };
  const source = fs.readFileSync(path.join(__dirname, "..", "js/fiveMinutePractice.js"), "utf8");
  vm.runInNewContext(source, context, { filename: "js/fiveMinutePractice.js" });
  return { context, values, writes, events, makeElement, raw(key) { return values.get(key); } };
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
  assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 0,
    "a failed completion must not dispatch a completion event");
});

test("Five-minute practice quota failure is surfaced to caller", () => {
  const key = "pacificEducationFiveMinutePractice";
  const h = harness(true);
  h.values.set(key, JSON.stringify({ "1": { completed: true } }));
  const before = h.raw(key);
  assert.equal(h.context.completeFiveMinutePractice(2), false);
  assert.equal(h.raw(key), before);
  assert.equal(h.writes.length, 0);
  assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 0);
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

test("Five-minute practice status reports invalid history instead of not-completed", () => {
  const key = "pacificEducationFiveMinutePractice";
  const malformed = '{"1":';
  const h = harness(false);
  h.values.set(key, malformed);
  const status = h.context.getFiveMinutePracticeStatus(1);
  assert.equal(status.valid, false, "corrupt history must be distinguishable from a valid incomplete day");
  assert.equal(status.historyError, "invalid-history");
  assert.notEqual(status.completed, false, "corrupt history must not be presented as an ordinary incomplete result");
  assert.equal(h.raw(key), malformed);
  assert.equal(h.writes.length, 0);
});

test("Five-minute practice progress reports unavailable for malformed history", () => {
  const key = "pacificEducationFiveMinutePractice";
  const malformed = '{"1":';
  const h = harness(false);
  h.values.set(key, malformed);
  const progress = h.context.getFiveMinutePracticeProgress();
  assert.equal(progress.valid, false);
  assert.equal(progress.historyError, "invalid-history");
  assert.equal(progress.completedDays, null, "unverified progress must not appear as zero");
  assert.equal(progress.remainingDays, null);
  assert.equal(progress.percentage, null);
  assert.equal(h.raw(key), malformed);
  assert.equal(h.writes.length, 0);
});

test("Five-minute practice completion and reset fail closed for malformed and wrong-shape history", () => {
  const key = "pacificEducationFiveMinutePractice";
  const invalidValues = ['{"1":', '["synthetic-record"]', "null", "7", '"text"'];
  for (const original of invalidValues) {
    const h = harness(false);
    h.values.set(key, original);
    assert.equal(h.context.completeFiveMinutePractice(2), false, "completion must reject invalid source: " + original);
    assert.equal(h.raw(key), original, "completion must preserve exact source: " + original);
    assert.equal(h.context.resetFiveMinutePracticeDay(1), false, "reset must reject invalid source: " + original);
    assert.equal(h.raw(key), original, "reset must preserve exact source: " + original);
    assert.equal(h.writes.length, 0, "invalid history must cause zero writes: " + original);
    assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 0,
      "invalid history must cause zero completion events: " + original);
  }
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

test("Five-minute practice absent history remains a valid empty state", () => {
  const h = harness(false);
  const status = h.context.getFiveMinutePracticeStatus(1);
  const progress = h.context.getFiveMinutePracticeProgress();
  assert.equal(status.valid, true);
  assert.equal(status.completed, false);
  assert.equal(progress.valid, true);
  assert.equal(progress.completedDays, 0);
  assert.equal(progress.remainingDays, 365);
  assert.equal(progress.percentage, 0);
});


test("Five-minute practice renderer exposes unavailable history and disables completion", () => {
  const key = "pacificEducationFiveMinutePractice";
  const malformed = '{"1":';
  const h = harness(false);
  h.values.set(key, malformed);
  const container = h.makeElement("section");
  h.context.window.PacificEducationFiveMinutePractice.render(container, 1);
  const statusText = container.children[5];
  const completeButton = container.children[6];
  assert.match(statusText.textContent, /unavailable/i,
    "renderer must not label corrupt history as an ordinary incomplete day");
  assert.equal(completeButton.disabled, true,
    "completion must be disabled while history validity is unknown");
  assert.equal(h.raw(key), malformed);
  assert.equal(h.writes.length, 0);
});

test("Five-minute practice renderer keeps completion available for valid absent history", () => {
  const h = harness(false);
  const container = h.makeElement("section");
  h.context.window.PacificEducationFiveMinutePractice.render(container, 1);
  assert.match(container.children[5].textContent, /not completed/i);
  assert.equal(container.children[6].disabled, false);
});


test("Five-minute practice treats an existing empty string as malformed, not absent", () => {
  const key = "pacificEducationFiveMinutePractice";
  const h = harness(false);
  h.values.set(key, "");
  const status = h.context.getFiveMinutePracticeStatus(1);
  const progress = h.context.getFiveMinutePracticeProgress();
  assert.equal(status.valid, false);
  assert.equal(status.historyError, "invalid-history");
  assert.equal(progress.valid, false);
  assert.equal(progress.historyError, "invalid-history");
  assert.equal(h.raw(key), "");
  assert.equal(h.writes.length, 0);
  assert.equal(h.context.completeFiveMinutePractice(2), false);
  assert.equal(h.context.resetFiveMinutePracticeDay(1), false);
  assert.equal(h.raw(key), "");
  assert.equal(h.writes.length, 0);
  assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 0);
});

test("Five-minute practice storage-read failure is unavailable and blocks writes", () => {
  const h = harness(false, true);
  const status = h.context.getFiveMinutePracticeStatus(1);
  const progress = h.context.getFiveMinutePracticeProgress();
  assert.equal(status.valid, false);
  assert.equal(status.historyError, "storage-read-failed");
  assert.equal(progress.valid, false);
  assert.equal(progress.historyError, "storage-read-failed");
  assert.equal(h.context.completeFiveMinutePractice(2), false);
  assert.equal(h.context.resetFiveMinutePracticeDay(1), false);
  assert.equal(h.writes.length, 0);
  assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 0);
});

test("Five-minute practice renderer disables completion when storage cannot be read", () => {
  const h = harness(false, true);
  const container = h.makeElement("section");
  h.context.window.PacificEducationFiveMinutePractice.render(container, 1);
  assert.match(container.children[5].textContent, /unavailable/i);
  assert.equal(container.children[6].disabled, true);
  assert.equal(h.writes.length, 0);
});


test("Five-minute practice invalid day does not access storage", () => {
  const h = harness(false, true);
  assert.equal(h.context.completeFiveMinutePractice(0), false);
  assert.equal(h.context.resetFiveMinutePracticeDay(366), false);
  assert.equal(h.context.getFiveMinutePracticeStatus(0).historyError, "invalid-day");
  assert.equal(h.writes.length, 0);
  assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 0);
});

test("Five-minute practice emits completion only after a successful write", () => {
  const key = "pacificEducationFiveMinutePractice";
  const h = harness(false);
  assert.equal(h.context.completeFiveMinutePractice(1), true);
  assert.equal(h.writes.length, 1);
  assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 1);
  assert.equal(JSON.parse(h.raw(key))["1"].completed, true);
});

test("Five-minute practice rejects invalid individual day records without changing source bytes", () => {
  const key = "pacificEducationFiveMinutePractice";
  const invalidHistories = [
    '{"1":"invalid"}',
    '{"1":{}}',
    '{"1":{"completed":false}}',
    '{"1":{"completed":true,"completedAt":7}}',
    '{"1":{"completed":true,"version":null}}',
    '{"0":{"completed":true}}',
    '{"01":{"completed":true}}',
    '{"366":{"completed":true}}'
  ];

  for (const original of invalidHistories) {
    const h = harness(false);
    h.values.set(key, original);

    const status = h.context.getFiveMinutePracticeStatus(1);
    const progress = h.context.getFiveMinutePracticeProgress();

    assert.equal(status.valid, false, "invalid day record must invalidate status: " + original);
    assert.equal(status.historyError, "invalid-history");
    assert.equal(progress.valid, false, "invalid day record must invalidate progress: " + original);
    assert.equal(progress.historyError, "invalid-history");
    assert.equal(progress.completedDays, null);
    assert.equal(h.context.completeFiveMinutePractice(2), false);
    assert.equal(h.context.resetFiveMinutePracticeDay(1), false);
    assert.equal(h.raw(key), original, "original history bytes must remain unchanged: " + original);
    assert.equal(h.writes.length, 0, "invalid record must cause zero writes: " + original);
    assert.equal(h.events.filter(event => event.type === "pacificEducationFiveMinutePracticeCompleted").length, 0);
  }
});

test("Five-minute practice accepts valid legacy and current completed-day records", () => {
  const key = "pacificEducationFiveMinutePractice";
  const h = harness(false);
  h.values.set(key, JSON.stringify({
    "1": { completed: true },
    "2": { completed: true, completedAt: "synthetic-date", version: "2.0.0" }
  }));

  assert.equal(h.context.getFiveMinutePracticeStatus(1).completed, true);
  assert.equal(h.context.getFiveMinutePracticeStatus(2).completed, true);
  assert.equal(h.context.getFiveMinutePracticeProgress().valid, true);
  assert.equal(h.context.getFiveMinutePracticeProgress().completedDays, 2);
});
