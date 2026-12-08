const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const MODULES = {
  reconciliation: "src/js/pacificEducationFinalReleaseControlReconciliation.js",
  returnGate: "src/js/pacificEducationFinalReleaseControlReturnGate.js",
  handoffGate: "src/js/pacificEducationFinalReleaseControlHandoffGate.js",
  integrityGate: "src/js/pacificEducationFinalReleaseControlIntegrityGate.js",
  handoffPacket: "src/js/pacificEducationFinalReleaseControlHandoffPacket.js",
  decisionVerification: "src/js/pacificEducationFinalReleaseDecisionVerificationGate.js"
};

function loadModule(path, window) {
  const source = fs.readFileSync(path, "utf8");
  vm.runInNewContext(source, { window, Date }, { filename: path });
}

function isolated(moduleName, stubs = {}) {
  const window = { ...stubs };
  loadModule(MODULES[moduleName], window);
  const names = {
    reconciliation: "PacificEducationFinalReleaseControlReconciliation",
    returnGate: "PacificEducationFinalReleaseControlReturnGate",
    handoffGate: "PacificEducationFinalReleaseControlHandoffGate",
    integrityGate: "PacificEducationFinalReleaseControlIntegrityGate",
    handoffPacket: "PacificEducationFinalReleaseControlHandoffPacket",
    decisionVerification: "PacificEducationFinalReleaseDecisionVerificationGate"
  };
  return window[names[moduleName]];
}

for (const moduleName of Object.keys(MODULES)) {
  test(moduleName + ": blocked build must never validate as successful", () => {
    const gate = isolated(moduleName);
    const built = moduleName === "reconciliation" ? gate.evaluate() : gate.build();
    assert.equal(built.status, "BLOCKED", "fixture must exercise the blocked path");
    assert.equal(gate.validate().valid, false,
      "validation must require an explicit success status and zero blockers");
  });
}

test("return gate reports the reconciliation API mismatch as a blocker", () => {
  const reconciliation = isolated("reconciliation");
  const window = { PacificEducationFinalReleaseControlReconciliation: reconciliation };
  loadModule(MODULES.returnGate, window);
  const result = window.PacificEducationFinalReleaseControlReturnGate.build();
  assert.ok(result.blockers.includes("final-release-control-reconciliation-unavailable"));
  assert.equal(result.status, "BLOCKED");
});

test("handoff gate can validate an explicitly successful return gate", () => {
  const window = {
    PacificEducationFinalReleaseControlReturnGate: {
      build: () => ({ status: "READY-FOR-FINAL-RELEASE-CONTROL", blockers: [] })
    }
  };
  loadModule(MODULES.handoffGate, window);
  const gate = window.PacificEducationFinalReleaseControlHandoffGate;
  assert.equal(gate.build().status, "HANDED-OFF-TO-FINAL-RELEASE-CONTROL");
  assert.equal(gate.validate().valid, true);
});

test("blocked release-control modules never grant production or deployment authority", () => {
  for (const moduleName of Object.keys(MODULES)) {
    const gate = isolated(moduleName);
    assert.notEqual(gate.productionApproved, true, moduleName);
    assert.notEqual(gate.productionEligible, true, moduleName);
    assert.notEqual(gate.deploymentAuthorized, true, moduleName);
  }
});

test("handoff packet rejects a blocked latest integrity snapshot", () => {
  const window = {
    PacificEducationFinalReleaseControlIntegrityAudit: {
      latest: () => ({
        auditId: "synthetic-blocked-audit",
        status: "BLOCKED",
        blockers: ["synthetic-blocker"],
        failClosed: true,
        productionApproved: false,
        productionEligible: false,
        deploymentAuthorized: false
      })
    },
    PacificEducationFinalReleaseControlAuditExport: {
      exportJSON: () => ({ ok: true, auditRecords: [], failClosed: true,
        productionApproved: false, productionEligible: false,
        deploymentAuthorized: false })
    },
    PacificEducationFinalReleaseControlHandoffGate: {
      build: () => ({ status: "HANDED-OFF-TO-FINAL-RELEASE-CONTROL", blockers: [] })
    }
  };
  loadModule("src/js/pacificEducationFinalReleaseControlHandoffPacket.js", window);
  const packet = window.PacificEducationFinalReleaseControlHandoffPacket.build();
  assert.equal(packet.status, "BLOCKED",
    "a packet must not be ready when its latest integrity snapshot is blocked");
});


test("integrity audit rejects an empty snapshot history", () => {
  const window = {};
  const localStorage = { getItem: () => "[]" };
  const source = fs.readFileSync(
    "src/js/pacificEducationFinalReleaseControlIntegrityAudit.js", "utf8"
  );
  vm.runInNewContext(source, { window, Date, localStorage });
  assert.equal(window.PacificEducationFinalReleaseControlIntegrityAudit.validate().valid, false,
    "an empty history must not pass validation through Array.every vacuity");
});

test("integrity audit does not treat a structurally valid BLOCKED snapshot as a successful audit", () => {
  const blocked = [{
    auditId: "synthetic-blocked-audit",
    createdAt: "2026-12-08T00:00:00.000Z",
    status: "BLOCKED",
    blockers: ["synthetic-blocker"],
    failClosed: true,
    productionApproved: false,
    productionEligible: false,
    deploymentAuthorized: false
  }];
  const window = {};
  const localStorage = { getItem: () => JSON.stringify(blocked) };
  const source = fs.readFileSync(
    "src/js/pacificEducationFinalReleaseControlIntegrityAudit.js", "utf8"
  );
  vm.runInNewContext(source, { window, Date, localStorage });
  assert.equal(window.PacificEducationFinalReleaseControlIntegrityAudit.validate().valid, false,
    "a BLOCKED snapshot must not be classified as a valid successful audit");
});
