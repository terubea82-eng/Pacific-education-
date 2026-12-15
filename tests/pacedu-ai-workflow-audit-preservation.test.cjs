const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function load(raw, failWrite) {
  const values = new Map();
  if (raw !== undefined) values.set("pacificEducationAIWorkflowAudit", raw);
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (failWrite) throw new Error("quota exceeded"); values.set(key, String(value)); },
  };
  const window = {
    localStorage,
    PacificEducationCore: { identity: { isAuthorized() { return true; } } },
    PacificEducationPacificGuardian: { checkAccess() { return { allowed: true }; } },
    dispatchEvent() {},
  };
  const context = {
    window, localStorage, Date, Math,
    CustomEvent: function(name, options) { this.type = name; this.detail = options && options.detail; },
  };
  context.globalThis = context;
  vm.runInNewContext(fs.readFileSync("js/pacificEducationAIWorkflow.js", "utf8"), context);
  return { api: window.PacificEducationAIWorkflow, values };
}

test("malformed AI workflow audit blocks an authorized workflow and preserves raw data", () => {
  const malformed = "{broken workflow audit";
  const { api, values } = load(malformed);
  const status = api.getStatus();
  assert.equal(status.auditReadable, false);
  assert.equal(status.auditRequiresManualReview, true);
  const result = api.start({ type: "worksheet_help" });
  assert.equal(result.success, false);
  assert.equal(result.reason, "audit_storage_unreadable");
  assert.equal(values.get("pacificEducationAIWorkflowAudit"), malformed);
});

test("wrong-shaped AI workflow audit is not interpreted as an empty audit", () => {
  const wrongShape = JSON.stringify({ event: "old" });
  const { api, values } = load(wrongShape);
  assert.equal(api.getStatus().auditReadable, false);
  assert.equal(api.start({ type: "support" }).success, false);
  assert.equal(values.get("pacificEducationAIWorkflowAudit"), wrongShape);
});

test("missing AI workflow audit remains a valid empty store", () => {
  const { api } = load();
  assert.equal(api.getStatus().auditReadable, true);
  assert.equal(api.start({ type: "support" }).success, true);
});

test("AI workflow is blocked when audit storage write fails", () => {
  const { api } = load(undefined, true);
  const result = api.start({ type: "support" });
  assert.equal(result.success, false);
  assert.equal(result.reason, "audit_storage_write_failed");
});
