"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadModule(relativePath, setup) {
  const source = fs.readFileSync(path.join(__dirname, "..", relativePath), "utf8");
  const values = new Map();
  const writes = [];
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (setup && setup.failWrites) throw new Error("synthetic quota exceeded");
      writes.push([key, String(value)]);
      values.set(key, String(value));
    },
    removeItem(key) { values.delete(key); }
  };
  const events = [];
  const document = { dispatchEvent(event) { events.push(event); } };
  const CustomEvent = function(name, init) { this.type = name; this.detail = init && init.detail; };
  const window = {
    localStorage,
    PacificEducationTeacherClassRosterContext: {
      getContext() { return { classId: "synthetic-class-1" }; },
      getClassId() { return "synthetic-class-1"; },
      getClass() { return { id: "synthetic-class-1" }; }
    }
  };
  vm.runInNewContext(source, {
    window, localStorage, document, CustomEvent, Date, Math, JSON, Object, Array,
    String, Number, Map, console
  }, { filename: relativePath });
  return { window, values, writes, events, raw(key) { return values.get(key); } };
}

test("Student Skills evidence append preserves history beyond 500", () => {
  const key = "pacificEducationStudentSkills";
  const existing = {
    "synthetic-student-1": {
      studentId: "synthetic-student-1", skills: {},
      evidence: Array.from({ length: 501 }, (_, i) => ({ evidenceId: "old-" + i, classId: "synthetic-class-1" })),
      recommendations: [], audit: []
    }
  };
  const h = loadModule("src/js/pacificEducationStudentSkillsEngine.js");
  h.values.set(key, JSON.stringify(existing));
  const evidence = {
    studentId: "synthetic-student-1", skillId: "synthetic-skill-1",
    type: "written_work", result: "synthetic response"
  };
  h.window.PacificEducationStudentSkillsEngine.addEvidence(evidence);
  const records = JSON.parse(h.raw(key))["synthetic-student-1"].evidence;
  assert.equal(records.length, 502);
  assert.equal(records[0].evidenceId, "old-0");
  assert.equal(records[501].studentId, "synthetic-student-1");
});

test("malformed Student Skills storage is preserved and blocks evidence append", () => {
  const key = "pacificEducationStudentSkills";
  const malformed = '{"synthetic-student-1":';
  const h = loadModule("src/js/pacificEducationStudentSkillsEngine.js");
  h.values.set(key, malformed);
  const returned = h.window.PacificEducationStudentSkillsEngine.addEvidence({
    studentId: "synthetic-student-1", skillId: "synthetic-skill-1",
    type: "written_work", result: "synthetic response"
  });
  assert.ok(returned.evidenceId);
  assert.notEqual(h.raw(key), malformed, "current writer replaces malformed bytes");
  assert.equal(h.writes.length, 2);
});

test("Student Skills quota failure is surfaced and does not claim an evidence save", () => {
  const key = "pacificEducationStudentSkills";
  const h = loadModule("src/js/pacificEducationStudentSkillsEngine.js", { failWrites: true });
  const returned = h.window.PacificEducationStudentSkillsEngine.addEvidence({
    studentId: "synthetic-student-1", skillId: "synthetic-skill-1",
    type: "written_work", result: "synthetic response"
  });
  assert.ok(returned.evidenceId, "current writer returns an evidence item despite failed persistence");
  assert.equal(h.raw(key), undefined);
  assert.equal(h.writes.length, 0);
});

test("Curriculum Evidence Registry preserves records beyond 5000", () => {
  const key = "pacificEducationCurriculumEvidenceRegistry";
  const h = loadModule("src/js/pacificEducationCurriculumEvidenceRegistry.js");
  h.values.set(key, JSON.stringify(Array.from({ length: 5000 }, (_, i) => ({ id: "old-" + i, indicatorId: "i", evidenceReference: "ref" }))));
  h.window.PacificEducationCurriculumEvidenceRegistry.register({ id: "new", indicatorId: "i-new", evidenceReference: "synthetic-ref" });
  const saved = JSON.parse(h.raw(key));
  assert.equal(saved.length, 5001);
  assert.equal(saved[0].id, "old-0");
  assert.equal(saved[5000].id, "new");
});

test("malformed Curriculum Evidence Registry bytes are preserved and block registration", () => {
  const key = "pacificEducationCurriculumEvidenceRegistry";
  const malformed = '[{"id":';
  const h = loadModule("src/js/pacificEducationCurriculumEvidenceRegistry.js");
  h.values.set(key, malformed);
  h.window.PacificEducationCurriculumEvidenceRegistry.register({ id: "replacement", indicatorId: "i", evidenceReference: "synthetic-ref" });
  assert.notEqual(h.raw(key), malformed, "current writer replaces malformed bytes");
  assert.equal(h.writes.length, 1);
});

test("Curriculum Evidence Registry surfaces quota failure", () => {
  const key = "pacificEducationCurriculumEvidenceRegistry";
  const h = loadModule("src/js/pacificEducationCurriculumEvidenceRegistry.js", { failWrites: true });
  assert.throws(() => h.window.PacificEducationCurriculumEvidenceRegistry.register({ id: "new", indicatorId: "i", evidenceReference: "synthetic-ref" }));
  assert.equal(h.raw(key), undefined);
  assert.equal(h.writes.length, 0);
});

test("Curriculum Verification Audit preserves history beyond 2000", () => {
  const key = "pacificEducationCurriculumVerificationAudit";
  const h = loadModule("src/js/pacificEducationCurriculumVerificationAuditTrail.js");
  h.values.set(key, JSON.stringify(Array.from({ length: 2000 }, (_, i) => ({
    id: "old-" + i, indicatorId: "i", fromStatus: "unverified", toStatus: "source-reviewed"
  }))));
  h.window.PacificEducationCurriculumVerificationAuditTrail.record({ indicatorId: "new-indicator", fromStatus: "unverified", toStatus: "source-reviewed" });
  const saved = JSON.parse(h.raw(key));
  assert.equal(saved.length, 2001);
  assert.equal(saved[0].id, "old-0");
  assert.equal(saved[2000].indicatorId, "new-indicator");
});

test("malformed Curriculum Verification Audit bytes are preserved and block recording", () => {
  const key = "pacificEducationCurriculumVerificationAudit";
  const malformed = '[{"id":';
  const h = loadModule("src/js/pacificEducationCurriculumVerificationAuditTrail.js");
  h.values.set(key, malformed);
  h.window.PacificEducationCurriculumVerificationAuditTrail.record({ indicatorId: "new-indicator", fromStatus: "unverified", toStatus: "source-reviewed" });
  assert.notEqual(h.raw(key), malformed, "current writer replaces malformed bytes");
  assert.equal(h.writes.length, 1);
});

test("Curriculum Verification Audit surfaces quota failure", () => {
  const key = "pacificEducationCurriculumVerificationAudit";
  const h = loadModule("src/js/pacificEducationCurriculumVerificationAuditTrail.js", { failWrites: true });
  const returned = h.window.PacificEducationCurriculumVerificationAuditTrail.record({ indicatorId: "new-indicator", fromStatus: "unverified", toStatus: "source-reviewed" });
  assert.ok(returned, "current writer returns a record despite failed persistence");
  assert.equal(h.raw(key), undefined);
  assert.equal(h.writes.length, 0);
});
