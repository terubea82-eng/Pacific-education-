const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function load(raw, failWrite) {
  const values = new Map();
  if (raw !== undefined) values.set("pacificEducationCoreState", raw);
  let writes = 0;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { writes += 1; if (failWrite) throw new Error("quota exceeded"); values.set(key, String(value)); },
  };
  const window = {
    localStorage,
    dispatchEvent() {},

  };
  const context = { window, localStorage, Date, Math, console, CustomEvent: function(name, options) { this.type = name; this.detail = options && options.detail; } };
  context.globalThis = context;
  vm.runInNewContext(fs.readFileSync("js/pacificEducationCore.js", "utf8"), context);
  return { api: window.PacificEducationCore, values, get writes() { return writes; } };
}

test("malformed core state blocks writes and preserves original learner history bytes", () => {
  const malformed = "{broken core state";
  const loaded = load(malformed);
  assert.equal(loaded.api.storageStatus().readable, false);
  assert.equal(loaded.api.storageStatus().requiresManualReview, true);
  assert.equal(loaded.api.saveState(), false);
  assert.equal(loaded.api.setIdentity({ name: "Test", authorized: true, prototypeSession: true }), false);
  assert.equal(loaded.api.resetPrototypeState(), false);
  assert.equal(loaded.values.get("pacificEducationCoreState"), malformed);
  assert.equal(loaded.writes, 0);
});

test("wrong-shaped learningHistory blocks core state writes", () => {
  const raw = JSON.stringify({ learningHistory: { old: "record" } });
  const loaded = load(raw);
  assert.equal(loaded.api.storageStatus().readable, false);
  assert.equal(loaded.api.saveState(), false);
  assert.equal(loaded.api.resetPrototypeProgress(), false);
  assert.equal(loaded.values.get("pacificEducationCoreState"), raw);
  assert.equal(loaded.writes, 0);
});

test("missing core state is a valid new store", () => {
  const loaded = load();
  assert.equal(loaded.api.storageStatus().readable, true);
  // Core initialization records its startup audit/event, then this explicit call saves once.
  assert.equal(loaded.api.saveState(), true);
  assert.equal(loaded.writes, 2);
});

test("valid legacy 365-day history remains intact and readable", () => {
  const record = { historyId: "legacy-365", day: 365, status: "completed" };
  const raw = JSON.stringify({ learningHistory: [record] });
  const loaded = load(raw);
  assert.equal(loaded.api.storageStatus().readable, true);
  assert.equal(loaded.api.getLearningHistory()[0].day, 365);
  assert.equal(loaded.api.getLearningHistory()[0].historyId, "legacy-365");
});

test("core write failure is surfaced and blocks subsequent mutations", () => {
  const loaded = load(undefined, true);
  const status = loaded.api.storageStatus();
  assert.equal(status.readable, true);
  assert.equal(status.writable, false);
  assert.equal(status.requiresManualReview, true);
  assert.equal(loaded.api.setIdentity({ name: "Test", authorized: true, prototypeSession: true }), false);
  assert.equal(loaded.api.resetPrototypeState(), false);
});
