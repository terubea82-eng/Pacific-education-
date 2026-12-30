const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../src/js/pacificEducationProductionReleaseEvidenceRegistry.js"),
  "utf8"
);

function createRegistry(initialValue) {
  const values = new Map();
  if (initialValue !== undefined) values.set("pacificEducationProductionReleaseEvidence", initialValue);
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
  return { registry: window.PacificEducationProductionReleaseEvidenceRegistry, values };
}

test("release evidence validation remains false until all required items are verified", () => {
  const { registry } = createRegistry();
  assert.equal(registry.validate().valid, false);
  const first = registry.required[0];
  registry.record({ itemId: first, evidenceReference: "synthetic://evidence/1", reviewerReference: "synthetic-reviewer", status: "verified" });
  assert.equal(registry.evaluate().complete, false);
  assert.equal(registry.validate().valid, false);
});

test("release evidence validation succeeds structurally when all required items are verified", () => {
  const { registry } = createRegistry();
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
  const { registry } = createRegistry();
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

test("malformed evidence storage is reported and never overwritten by record attempts", () => {
  const original = "{not-valid-json";
  const { registry, values } = createRegistry(original);
  const rejected = registry.record({
    itemId: registry.required[0],
    evidenceReference: "synthetic://must-not-overwrite",
    reviewerReference: "synthetic-reviewer",
    status: "pending"
  });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.error, "evidence-storage-unreadable");
  assert.equal(values.get("pacificEducationProductionReleaseEvidence"), original);
  assert.equal(registry.validate().valid, false);
  assert.equal(registry.evaluate().complete, false);
  assert.equal(registry.evaluate().storageError, "evidence-storage-unreadable");
  assert.throws(() => registry.list(), /evidence-storage-unreadable/);
});

test("non-array evidence storage is treated as unreadable and preserved", () => {
  const original = JSON.stringify({ records: [] });
  const { registry, values } = createRegistry(original);
  const rejected = registry.record({
    itemId: registry.required[0],
    evidenceReference: "synthetic://must-not-overwrite-object",
    reviewerReference: "synthetic-reviewer",
    status: "pending"
  });
  assert.equal(rejected.ok, false);
  assert.equal(rejected.error, "evidence-storage-unreadable");
  assert.equal(values.get("pacificEducationProductionReleaseEvidence"), original);
});


test("release evidence reset is disabled and preserves existing records", () => {
  const { registry } = createRegistry();
  const itemId = registry.required[0];
  const saved = registry.record({
    itemId,
    evidenceReference: "synthetic://preserve-on-reset",
    reviewerReference: "synthetic-reviewer",
    status: "pending"
  });
  assert.equal(saved.ok, true);
  const before = registry.list();
  const reset = registry.reset();
  const after = registry.list();
  assert.equal(reset.ok, false);
  assert.equal(reset.error, "evidence-reset-disabled-export-required");
  assert.equal(after.length, before.length);
  assert.equal(after[0].evidenceReference, "synthetic://preserve-on-reset");
});
