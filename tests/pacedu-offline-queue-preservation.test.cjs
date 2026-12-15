"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const runtimeSource = fs.readFileSync(
  require.resolve("../src/js/pacificEducationOfflineRuntime.js"),
  "utf8"
);

function makeRuntime(rawValue) {
  let raw = rawValue;
  const writes = [];
  const localStorage = {
    getItem(key) {
      assert.equal(key, "pacificEducationOfflineProgressQueue");
      return raw;
    },
    setItem(key, value) {
      assert.equal(key, "pacificEducationOfflineProgressQueue");
      writes.push(value);
      raw = value;
    }
  };
  const window = {};
  vm.runInNewContext(runtimeSource, {
    window,
    localStorage,
    navigator: { onLine: false },
    Date,
    Promise
  });
  return { api: window.PacificEducationOfflineRuntime, writes, raw: () => raw };
}

test("malformed offline queue blocks append and preserves the original bytes", () => {
  const malformed = "{not valid json";
  const runtime = makeRuntime(malformed);
  const result = runtime.api.queueProgress({
    type: "progress",
    lessonId: "synthetic-lesson",
    dayNumber: 12,
    completed: true
  });
  assert.equal(result.success, false);
  assert.equal(runtime.raw(), malformed);
  assert.equal(runtime.writes.length, 0);
});

test("wrong-shaped offline queue blocks append and preserves the original value", () => {
  const wrongShape = JSON.stringify({ records: [{ dayNumber: 365 }] });
  const runtime = makeRuntime(wrongShape);
  const result = runtime.api.queueProgress({
    type: "progress",
    lessonId: "synthetic-lesson",
    dayNumber: 12,
    completed: true
  });
  assert.equal(result.success, false);
  assert.equal(runtime.raw(), wrongShape);
  assert.equal(runtime.writes.length, 0);
});

test("legacy 365-day queue records remain readable and unchanged", () => {
  const legacy = JSON.stringify([
    { type: "progress", lessonId: "legacy-lesson", dayNumber: 365, completed: true }
  ]);
  const runtime = makeRuntime(legacy);
  const result = runtime.api.getQueue();
  assert.equal(result.count, 1);
  assert.equal(result.items[0].dayNumber, 365);
  assert.equal(runtime.raw(), legacy);
  assert.equal(runtime.writes.length, 0);
});
