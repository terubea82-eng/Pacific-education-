const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "../src/js");
function boot(file, exportName, key, initialValue) {
  const values = new Map();
  if (initialValue !== undefined) values.set(key, initialValue);
  const window = {};
  const document = { dispatchEvent() {} };
  class CustomEvent { constructor(type, options) { this.type = type; this.detail = options && options.detail; } }
  const localStorage = {
    getItem(k) { return values.has(k) ? values.get(k) : null; },
    setItem(k, v) { values.set(k, String(v)); },
    removeItem(k) { values.delete(k); }
  };
  vm.runInNewContext(fs.readFileSync(path.join(root, file), "utf8"), {
    window, document, localStorage, CustomEvent, Date, JSON, String, Object, Array
  });
  return { api: window[exportName], values, key };
}

const cases = [
  {
    file: "pacificEducationProductionGateAudit.js",
    name: "PacificEducationProductionGateAudit",
    key: "pacificEducationProductionGateAudit",
    create(api) { return api.createSnapshot(); },
    capacity: 200,
    capacityError: "audit-capacity-reached-export-required",
    resetError: "audit-reset-disabled-export-required"
  },
  {
    file: "pacificEducationProductionReleaseReviewDecision.js",
    name: "PacificEducationProductionReleaseReviewDecision",
    key: "pacificEducationProductionReleaseReviewDecisions",
    create(api) { return api.record({ decision: "hold-pending-evidence", reviewerReference: "synthetic-reviewer" }); },
    capacity: 500,
    capacityError: "decision-capacity-reached-export-required",
    resetError: "decision-reset-disabled-export-required"
  },
  {
    file: "pacificEducationExternalApprovalRegistry.js",
    name: "PacificEducationExternalApprovalRegistry",
    key: "pacificEducationExternalApprovals",
    create(api) { return api.record({ id: "approval-new", requirementId: "security", approvalType: "security", evidenceReference: "synthetic://evidence", reviewerReference: "synthetic-reviewer" }); },
    capacity: 1000,
    capacityError: "approval-capacity-reached-export-required",
    resetError: "approval-reset-disabled-export-required"
  }
];

for (const item of cases) {
  test(item.name + " preserves malformed and non-array storage and fails closed", () => {
    for (const bad of ["{malformed", JSON.stringify({ unexpected: true })]) {
      const instance = boot(item.file, item.name, item.key, bad);
      assert.equal(instance.api.storageStatus().readable, false);
      assert.equal(item.create(instance.api).ok, false);
      assert.equal(instance.values.get(item.key), bad);
      assert.equal(instance.api.validate().valid, false);
    }
  });

  test(item.name + " refuses destructive reset and preserves stored records", () => {
    const original = JSON.stringify([{ id: "keep-me" }]);
    const instance = boot(item.file, item.name, item.key, original);
    assert.equal(instance.api.reset().error, item.resetError);
    assert.equal(instance.values.get(item.key), original);
  });

  test(item.name + " refuses overflow without truncating prior records", () => {
    const rows = Array.from({ length: item.capacity }, (_, i) => ({ id: "synthetic-" + i }));
    const original = JSON.stringify(rows);
    const instance = boot(item.file, item.name, item.key, original);
    assert.equal(item.create(instance.api).error, item.capacityError);
    assert.equal(instance.values.get(item.key), original);
  });
}

test("external approvals reject duplicate IDs instead of replacing history", () => {
  const original = JSON.stringify([{ id: "same-id", requirementId: "security", approvalType: "security", evidenceReference: "old", reviewerReference: "reviewer" }]);
  const instance = boot("pacificEducationExternalApprovalRegistry.js", "PacificEducationExternalApprovalRegistry", "pacificEducationExternalApprovals", original);
  const result = instance.api.record({ id: "same-id", requirementId: "security", approvalType: "security", evidenceReference: "new", reviewerReference: "reviewer" });
  assert.equal(result.error, "approval-id-already-exists-append-only");
  assert.equal(instance.values.get(instance.key), original);
});
