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

test("Student Skills evidence append preserves history beyond 500 and reports quota failure", () => {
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
  const saved = h.window.PacificEducationStudentSkillsEngine.addEvidence(evidence);
  assert.ok(saved.evidenceId);
  const records = JSON.parse(h.raw(key))["synthetic-student-1"].evidence;
  assert.equal(records.length, 502);
  assert.equal(records[0].evidenceId, "old-0");
  assert.equal(records[501].studentId, "synthetic-student-1");

  const q = loadModule("src/js/pacificEducationStudentSkillsEngine.js", { failWrites: true });
  const unsaved = q.window.PacificEducationStudentSkillsEngine.addEvidence(evidence);
  assert.ok(unsaved.evidenceId, "writer returns an evidence item despite failed persistence");
  assert.equal(q.raw(key), undefined);
  assert.equal(q.writes.length, 0);
});

test("Student Skills malformed storage is not replaced on evidence append", () => {
  const key = "pacificEducationStudentSkills";
  const malformed = '{"synthetic-student-1":';
  const h = loadModule("src/js/pacificEducationStudentSkillsEngine.js");
  h.values.set(key, malformed);
  h.window.PacificEducationStudentSkillsEngine.addEvidence({
    studentId: "synthetic-student-1", skillId: "synthetic-skill-1",
    type: "written_work", result: "synthetic response"
  });
  assert.notEqual(h.raw(key), malformed);
});

test("Curriculum Evidence Registry exposes the 5000-record cap and malformed fallback", () => {
  const key = "pacificEducationCurriculumEvidenceRegistry";
  const h = loadModule("src/js/pacificEducationCurriculumEvidenceRegistry.js");
  h.values.set(key, JSON.stringify(Array.from({ length: 5000 }, (_, i) => ({ id: "old-" + i, indicatorId: "i", evidenceReference: "ref" }))));
  h.window.PacificEducationCurriculumEvidenceRegistry.register({ id: "new", indicatorId: "i-new", evidenceReference: "synthetic-ref" });
  const saved = JSON.parse(h.raw(key));
  assert.equal(saved.length, 5000);
  assert.equal(saved[0].id, "old-1");
  assert.equal(saved[4999].id, "new");

  const malformed = loadModule("src/js/pacificEducationCurriculumEvidenceRegistry.js");
  malformed.values.set(key, '[{"id":');
  malformed.window.PacificEducationCurriculumEvidenceRegistry.register({ id: "replacement", indicatorId: "i", evidenceReference: "synthetic-ref" });
  assert.notEqual(malformed.raw(key), '[{"id":');
});

test("Curriculum verification audit preserves neither history beyond 2000 nor malformed bytes", () => {
  const key = "pacificEducationCurriculumVerificationAudit";
  const h = loadModule("src/js/pacificEducationCurriculumVerificationAuditTrail.js");
  h.values.set(key, JSON.stringify(Array.from({ length: 2000 }, (_, i) => ({
    id: "old-" + i, indicatorId: "i", fromStatus: "unverified", toStatus: "source-reviewed"
  }))));
  h.window.PacificEducationCurriculumVerificationAuditTrail.record({ indicatorId: "new-indicator", fromStatus: "unverified", toStatus: "source-reviewed" });
  const saved = JSON.parse(h.raw(key));
  assert.equal(saved.length, 2000);
  assert.equal(saved[0].id, "old-1");

  const malformed = loadModule("src/js/pacificEducationCurriculumVerificationAuditTrail.js");
  malformed.values.set(key, '[{"id":');
  malformed.window.PacificEducationCurriculumVerificationAuditTrail.record({ indicatorId: "new-indicator", fromStatus: "unverified", toStatus: "source-reviewed" });
  assert.notEqual(malformed.raw(key), '[{"id":');
});
