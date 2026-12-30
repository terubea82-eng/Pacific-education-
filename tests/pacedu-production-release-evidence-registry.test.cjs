const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../src/js/pacificEducationProductionReleaseEvidenceRegistry.js"),
  "utf8"
);

function createRegistry() {
  const values = new Map();
  const window = {};
  const document = { dispatchEvent() {} };
  class CustomEvent {
    constructor(type, options) { this.type = type; this.detail = options && options.detail; }
  }
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  vm.runInNewContext(source, { window, document, localStorage, CustomEvent, Date, JSON, String, Object });
  return window.PacificEducationProductionReleaseEvidenceRegistry;
}

test("release evidence validation remains false until all required items are verified", () => {
  const registry = createRegistry();
  assert.equal(registry.validate().valid, false);
  const first = registry.required[0];
  registry.record({ itemId: first, evidenceReference: "synthetic://evidence/1", reviewerReference: "synthetic-reviewer", status: "verified" });
  assert.equal(registry.evaluate().complete, false);
  assert.equal(registry.validate().valid, false);
});

test("release evidence validation succeeds structurally when all required items are verified", () => {
  const registry = createRegistry();
  registry.required.forEach((itemId, index) => {
    registry.record({
      itemId,
      evidenceReference: "synthetic://evidence/" + (index + 1),
      reviewerReference: "synthetic-reviewer",
      status: "verified"
    });
  });
  assert.equal(registry.evaluate().complete, true);
  assert.equal(registry.validate().valid, true);
  assert.equal(registry.validate().prototype, true);
  assert.equal(registry.validate().productionEligible, false);
});

test("release evidence registry refuses capacity overflow without deleting earlier records", () => {
  const registry = createRegistry();
  const itemId = registry.required[0];
  for (let index = 0; index < 1000; index += 1) {
    const result = registry.record({
      itemId,
      evidenceReference: "synthetic://capacity/" + index,
      reviewerReference: "synthetic-reviewer",
      status: "pending"
    });
    assert.equal(result.ok, true);
  }
  const before = registry.list();
  const rejected = registry.record({
    itemId,
    evidenceReference: "synthetic://capacity/overflow",
    reviewerReference: "synthetic-reviewer",
    status: "pending"
  });
  const after = registry.list();
  assert.equal(rejected.ok, false);
  assert.equal(rejected.error, "evidence-capacity-reached-export-required");
  assert.equal(after.length, 1000);
  assert.equal(after[0].evidenceReference, before[0].evidenceReference);
  assert.equal(after[999].evidenceReference, before[999].evidenceReference);
});
